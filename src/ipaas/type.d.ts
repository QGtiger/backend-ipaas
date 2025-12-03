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
    // 自动刷新逻辑
    // 1. 被动刷新: 每次请求后， 判断响应 体中是否存在 token 失效的提示， 如果有则自动刷新 token
    // 2. 主动刷新: 配置token 有效时间， 下次使用授权前， 判断token 是否失效， 如果失效则自动刷新 token
    // refreshMode: 'passive' | 'active'; // 刷新模式
    activeTimesMs?: number; // 主动刷新时间 单位: 毫秒
    // 是否失效的判断
    // isTokenInvalidScript?: string; // 判断token 是否失效的脚本 (response: any) => boolean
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
