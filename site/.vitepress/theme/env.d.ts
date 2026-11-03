/**
 * 文件功能：声明构建期由 Vite define 注入的全局常量类型。
 */

/** 构建时读取环境变量 ICP_BEIAN 注入的工信部备案号，未配置时为空字符串。 */
declare const __SITE_BEIAN_NUMBER__: string;

/** 构建时读取环境变量 ICP_BEIAN_HREF 注入的工信部备案跳转地址。 */
declare const __SITE_BEIAN_HREF__: string;

/** 构建时读取环境变量 PSB_BEIAN 注入的公安备案号，未配置时为空字符串。 */
declare const __SITE_PSB_BEIAN_NUMBER__: string;

/** 公安备案跳转地址：取自 PSB_BEIAN_HREF，缺省按备案号自动生成官方查询链接。 */
declare const __SITE_PSB_BEIAN_HREF__: string;

/** 公安备案徽标地址：取自 PSB_BEIAN_ICON，缺省使用 site/public 下的内置官方警徽。 */
declare const __SITE_PSB_BEIAN_ICON__: string;
