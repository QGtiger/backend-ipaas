// 输出数据结构
interface OutputStrcut {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  children: OutputStrcut[];
}

type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'datetime'
  | 'any'
  | 'list'
  | 'struct';

type HttpMethod = 'POST' | 'GET' | 'DELETE' | 'PUT' | 'PATCH';

interface ExcuteInfer {
  mode: 'http' | 'code';
  httpModeConfig: {
    method: HttpMethod;
    url: string;
    params: Record<string, string>;
    headers: Record<string, string>;
    body: Record<string, string>;
    hooks?: {
      pre?: string; // 请求前 request解析 解析脚本 (opts: {context: any, request: any}) => request
      post?: string; // 请求后 response 解析 不解析，默认返回原始数据
    };
  };
  codeModeConfig: {
    script: string; // 脚本执行
  };
}

type IpaasAuthProtocol = {
  type: 'session_auth' | 'app_key' | 'none';
  doc?: string;
  inputs: Array<any>;
  // 授权本身就是对外部云计算服务，进行数据通信处理，获取三方 token
  excuteProtocol: ExcuteInfer;

  tokenConfig: {
    isAutoRefresh: true; //是否在token 失效的时候，自动刷新token
    // 是否失效的判断
    isTokenInvalid: string; // 判断token 是否失效的脚本 (response: any) => boolean
  };

  outputs: OutputStrcut[];
};

type IpaasAction = {
  code: string;
  name: string;
  description: string;
  group: string;

  inputs: Array<any>;
  excuteProtocol: ExcuteInfer;
  outputs: OutputStrcut[];
};
