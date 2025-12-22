import { BadRequestException } from '@nestjs/common';
import axios from 'axios';

function getNestedValue(obj, path) {
  return new Function('context', `return ${path}`).call(obj, obj);
}

export function parseTemplate(template: string, context: Record<string, any>) {
  // 边界情况：空字符串
  if (!template) {
    return undefined;
  }

  // 匹配 {{表达式}} 的正则表达式（非贪婪匹配）
  const regex = /\{\{(.*?)\}\}/g;
  let match: RegExpExecArray | null = null;

  let preIndex = 0;
  const matchValues = [];
  regex.lastIndex = 0;
  while ((match = regex.exec(template))) {
    const [str, variable] = match;
    const index = match.index;
    const s = template.slice(preIndex, index);
    s && matchValues.push(s);
    matchValues.push(getNestedValue(context, variable));
    preIndex = index + str.length;
  }

  const lastValue = template.slice(preIndex);
  lastValue && matchValues.push(lastValue);

  let result = undefined;
  for (const value of matchValues) {
    result = result ? result + value : value;
  }
  return result;
}

export function parseObject(obj: any, context: Record<string, any>) {
  // 处理 null 和 undefined
  if (obj === null || obj === undefined) {
    return obj;
  }

  // 处理数组
  if (Array.isArray(obj)) {
    return obj.map((item) => parseObject(item, context));
  }

  // 处理对象
  if (typeof obj === 'object' && obj !== null) {
    return Object.keys(obj).reduce((acc, key) => {
      acc[parseTemplate(obj[key], context)] = parseTemplate(obj[key], context);
      return acc;
    }, {});
  }

  // 处理字符串
  if (typeof obj === 'string') {
    return parseTemplate(obj, context);
  }
  return obj;
}

/**
 * 执行 JavaScript 代码
 * @param script JavaScript 代码字符串
 * @param context 执行上下文，代码中可以通过变量名直接访问
 * @param timeout 超时时间（毫秒），默认 5000ms
 * @returns 执行结果
 *
 * @example
 * executeScript('async main(a, b) { return a + b }', {a: 1, b: 2}) // => 3
 */
export function executeScript(
  script: string,
  argsMap: Record<string, any> = {},
  timeout = 30000,
): any {
  try {
    // 构建函数参数列表
    const contextKeys = Object.keys(argsMap);
    const contextValues = Object.values(argsMap);

    // 创建执行函数
    // 使用 new Function 创建函数，参数是 argsMap 的所有 key，函数体是 script
    const func = new Function(
      ...contextKeys,
      `${script}
      if (!main) {
        throw new Error('main function is not defined');
      }
      return main(${contextKeys.join(', ')})`,
    );

    // 设置超时
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Script execution timeout'));
      }, timeout);

      try {
        // 执行函数，传入 context 的所有 value
        const result = Promise.resolve(func(...contextValues));

        result.then(resolve, reject).finally(() => {
          clearTimeout(timer);
        });
      } catch (error) {
        clearTimeout(timer);
        reject(error);
      }
    });
  } catch (error) {
    throw new Error(`Script execution failed: ${error.message}`);
  }
}

export async function executeHttpProtocol(opts: {
  context: Record<string, any>;
  httpProtocol: ExcuteInfer['httpModeConfig'];
}): Promise<any> {
  const { context, httpProtocol } = opts;
  const { url, method, params, headers, body, hooks } = httpProtocol;

  const requestConfig = await new Promise((resolve) => {
    const config = {
      url: parseTemplate(url, context) + '',
      method: method.toUpperCase(),
      params: parseObject(params, context),
      headers: parseObject(headers, context),
      data: parseObject(body, context),
    };
    if (hooks?.pre) {
      resolve(
        executeScript(hooks.pre, {
          opts: {
            context,
            request: config,
          },
        }),
      );
    } else {
      resolve(config);
    }
  });

  const response = await axios(requestConfig);

  const responseData = await new Promise((resolve) => {
    if (hooks?.post) {
      resolve(
        executeScript(hooks.post, {
          opts: {
            context,
            response,
          },
        }),
      );
    } else {
      resolve(response.data);
    }
  });

  return responseData;
}

export function executeByProtocol(opts: {
  context: Record<string, any>;
  protocol: ExcuteInfer;
}): Promise<any> {
  const { context, protocol } = opts;
  const { mode } = protocol;
  if (mode === 'http') {
    return executeHttpProtocol({
      context,
      httpProtocol: protocol.httpModeConfig,
    });
  } else if (mode === 'code') {
    return executeScript(protocol.codeModeConfig.script, context);
  } else {
    throw new BadRequestException('不支持的执行模式');
  }
}
