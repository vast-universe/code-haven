// 文档目录：方向 → 技术 → 分组 → 文档。
// - 方向（category）只用来在首页、技术切换菜单里分组，不出现在地址里
// - 技术（tech）是地址的第一层：/docs/<技术>
// - 文档对应 content/docs/<技术>/<文档>.mdx，地址是 /docs/<技术>/<文档>
//
// 新增文档：在 content/docs/<技术>/ 下新建 .mdx，再到下面对应技术的 sections 里登记。
// 新增技术：在 techs 里加一项，并新建 content/docs/<技术>/ 目录。
// 注意：这个文件也会被 scripts/build-search-index.mjs 直接用 Node 读取，不要 import 别的文件。

export type DocMeta = {
  /** 文件名（不含 .mdx），也是地址最后一段 */
  slug: string;
  title: string;
  description: string;
};

/** 分组所属的层级：在左侧菜单和技术首页里分成「基础 / 进阶 / 源码 / 面试」几段 */
export type DocLevel = "basic" | "advanced" | "source" | "interview";

export const levels: Record<DocLevel, { title: string; description: string }> = {
  basic: {
    title: "基础",
    description: "语法、常用 API 和日常开发必会的内容，建议按顺序看。",
  },
  advanced: {
    title: "进阶",
    description: "底层原理、运行机制和更专业的浏览器能力，有了基础再看。",
  },
  source: {
    title: "源码",
    description: "对照真实的源码，看框架和工具内部是怎么实现的，适合进阶内容都熟悉之后再看。",
  },
  interview: {
    title: "面试",
    description: "按主题整理的高频面试题，答案链接到对应的详细文章。",
  },
};

export type DocSection = {
  title: string;
  /** 可选；不写时菜单里不显示层级标题 */
  level?: DocLevel;
  items: DocMeta[];
};

export type CategoryId =
  | "frontend"
  | "language"
  | "cs"
  | "backend"
  | "devops"
  | "ai"
  | "guide";

export type Category = {
  id: CategoryId;
  title: string;
  description: string;
};

export type Tech = {
  /** 地址第一段，也是 content/docs 下的目录名 */
  slug: string;
  title: string;
  description: string;
  category: CategoryId;
  /** 徽章上的文字，2～4 个字符 */
  badge: string;
  /** 徽章的 Tailwind 颜色类 */
  color: string;
  sections: DocSection[];
};

export type DocEntry = DocMeta & {
  /** <技术>/<文档>，搜索索引和更新时间都用它做键 */
  key: string;
  href: string;
  tech: Tech;
  section: DocSection;
  level?: DocLevel;
};

export const categories: Category[] = [
  { id: "frontend", title: "前端", description: "框架、样式和页面开发" },
  { id: "language", title: "语言基础", description: "JavaScript、TypeScript 等语言本身" },
  { id: "cs", title: "计算机基础", description: "计算机网络、数据结构和算法等通用基础" },
  { id: "backend", title: "后端", description: "服务端、数据库和接口" },
  { id: "devops", title: "DevOps / 工具", description: "版本管理、容器和系统" },
  { id: "ai", title: "AI", description: "提示词、Agent 和大模型应用" },
  { id: "guide", title: "使用说明", description: "这个文档站本身怎么用" },
];

export const techs: Tech[] = [
  // ---------- 前端 ----------
  {
    slug: "react",
    title: "React",
    description: "组件、Hooks、状态管理和性能优化。",
    category: "frontend",
    badge: "Re",
    color: "bg-sky-500 text-white",
    sections: [
      {
        title: "Hooks",
        items: [
          {
            slug: "use-effect",
            title: "useEffect",
            description: "副作用、依赖数组、清理函数和常见问题。",
          },
        ],
      },
    ],
  },
  {
    slug: "vue",
    title: "Vue",
    description: "响应式、组合式 API 和生态。",
    category: "frontend",
    badge: "Vue",
    color: "bg-emerald-500 text-white",
    sections: [],
  },
  {
    slug: "nextjs",
    title: "Next.js",
    description: "App Router、渲染方式、缓存和部署。",
    category: "frontend",
    badge: "N",
    color: "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900",
    sections: [],
  },
  {
    slug: "css",
    title: "CSS",
    description: "布局、Tailwind CSS 和动画。",
    category: "frontend",
    badge: "CSS",
    color: "bg-indigo-500 text-white",
    sections: [],
  },
  // ---------- 语言基础 ----------
  {
    slug: "javascript",
    title: "JavaScript",
    description: "语法、异步、原型和浏览器 API。",
    category: "language",
    badge: "JS",
    color: "bg-yellow-400 text-neutral-900",
    sections: [
      {
        title: "语法基础",
        level: "basic",
        items: [
          {
            slug: "variables-and-scope",
            title: "变量和作用域",
            description: "var、let、const 的区别，作用域和变量提升，全局作用域的两层和块级作用域的细节。",
          },
          {
            slug: "data-types",
            title: "数据类型",
            description: "原始类型、引用类型、类型判断和类型转换。",
          },
          {
            slug: "operators-and-control-flow",
            title: "运算符和流程控制",
            description: "算术、逻辑和其他运算符，优先级、自动分号插入，以及条件和循环语句。",
          },
          {
            slug: "error-handling",
            title: "错误处理",
            description: "错误类型、try/catch/finally、自定义错误，错误分类、断言、错误监控和 React 错误边界。",
          },
        ],
      },
      {
        title: "内置对象",
        level: "basic",
        items: [
          {
            slug: "strings",
            title: "字符串常用方法",
            description: "长度和 Unicode、查找、截取、替换、模板字符串和排序。",
          },
          {
            slug: "arrays",
            title: "数组常用方法",
            description: "遍历、查找、变换和排序数组的常用方法。",
          },
          {
            slug: "object-methods",
            title: "Object 的静态方法",
            description: "创建、遍历、复制合并、判断属性、分组，以及原型污染。",
          },
          {
            slug: "math",
            title: "数学运算和随机数",
            description: "取整、最大最小值、随机数和洗牌、角度换算，以及 Number 的判断和解析。",
          },
          {
            slug: "regex",
            title: "正则表达式",
            description: "语法、分组、断言、常用方法，以及 lastIndex 和回溯的坑。",
          },
          {
            slug: "date-and-intl",
            title: "日期和 Intl 格式化",
            description: "Date 的用法和坑，用 Intl 格式化日期、相对时间和金额。",
          },
          {
            slug: "json",
            title: "JSON",
            description: "stringify 和 parse 的规则、参数，以及大整数、循环引用的处理。",
          },
        ],
      },
      {
        title: "函数与对象",
        level: "basic",
        items: [
          {
            slug: "functions-and-closures",
            title: "函数和闭包",
            description: "函数的几种写法、arguments 和 IIFE，闭包的用法、完整的防抖节流、React 的闭包陷阱。",
          },
          {
            slug: "this",
            title: "this 指向",
            description: "不同调用方式下 this 指向谁，call、apply、bind，间接调用、class 和全局环境里的 this。",
          },
          {
            slug: "prototype-and-class",
            title: "原型和 class",
            description: "原型链的全貌、ES5 的几种继承、class 的写法、继承内置类和 Mixin。",
          },
        ],
      },
      {
        title: "ES6+ 新特性",
        level: "basic",
        items: [
          {
            slug: "es6-overview",
            title: "ES6+ 总览",
            description: "ES2015 到现在每年新增了哪些常用特性，当速查表用。",
          },
          {
            slug: "destructuring-and-spread",
            title: "解构、展开和剩余参数",
            description: "数组和对象的解构，以及 ... 的两种用法。",
          },
          {
            slug: "modules",
            title: "模块",
            description: "import 和 export 的写法，单例和实时绑定、导入 JSON、import.meta、动态导入和 CommonJS 互操作。",
          },
          {
            slug: "map-and-set",
            title: "Map 和 Set",
            description: "Map、Set 以及 WeakMap、WeakSet 的用法和区别。",
          },
          {
            slug: "optional-chaining",
            title: "可选链和空值合并",
            description: "?.、?? 和逻辑赋值运算符。",
          },
          {
            slug: "symbol",
            title: "Symbol",
            description: "唯一值、作为属性键、全局注册和内置 Symbol。",
          },
          {
            slug: "iterators-and-generators",
            title: "迭代器和生成器",
            description: "可迭代协议、生成器的 next 传值、return 和 throw、yield*，以及异步迭代。",
          },
        ],
      },
      {
        title: "异步",
        level: "basic",
        items: [
          {
            slug: "event-loop",
            title: "事件循环",
            description: "调用栈、宏任务、微任务和代码的执行顺序。",
          },
          {
            slug: "promise",
            title: "Promise",
            description: "Promise 的状态、链式调用和并发方法，thenable、promisify、串行执行、取消和常见反模式。",
          },
          {
            slug: "async-await",
            title: "async / await",
            description: "用同步的写法写异步代码，错误处理、return await、并行时的取消、竞态和异步初始化。",
          },
        ],
      },
      {
        title: "浏览器基础",
        level: "basic",
        items: [
          {
            slug: "dom",
            title: "DOM 操作",
            description: "查找、修改、创建和删除元素，节点遍历、property 和 attribute、尺寸和位置。",
          },
          {
            slug: "events",
            title: "事件",
            description: "事件监听、冒泡和委托，键盘和输入法、指针和焦点事件，自定义事件和 EventTarget。",
          },
          {
            slug: "bom",
            title: "BOM：window、location 和 history",
            description: "window、location、history、navigator，前端路由原理和页面生命周期。",
          },
          {
            slug: "fetch",
            title: "网络请求",
            description: "用 fetch 发请求、处理响应和错误，请求选项、进度、重试和去重，和 axios 的对比。",
          },
          {
            slug: "storage",
            title: "本地存储",
            description: "localStorage、sessionStorage 和 Cookie，过期封装、跨标签页通信、容量和清除策略。",
          },
        ],
      },
      {
        title: "语言原理",
        level: "advanced",
        items: [
          {
            slug: "execution-context",
            title: "执行上下文和调用栈",
            description: "执行上下文的组成、环境记录的种类、this 绑定、块级作用域和闭包的底层。",
          },
          {
            slug: "type-conversion-internals",
            title: "类型转换的底层规则",
            description: "ToPrimitive、加号和 == 的判断步骤。",
          },
          {
            slug: "number-internals",
            title: "数字的底层表示",
            description: "IEEE 754、精度问题、安全整数、-0 和 NaN、舍入、位运算和 BigInt。",
          },
          {
            slug: "property-descriptors",
            title: "属性描述符和对象冻结",
            description: "writable、enumerable、configurable，以及 freeze 和 seal。",
          },
          {
            slug: "proxy-and-reflect",
            title: "Proxy 和 Reflect",
            description: "拦截对象操作，以及用它实现简易的响应式。",
          },
          {
            slug: "strict-mode-and-eval",
            title: "严格模式、eval 和 with",
            description: "严格模式的全部变化，以及 eval、new Function 和 with 为什么危险。",
          },
        ],
      },
      {
        title: "引擎与运行时",
        level: "advanced",
        items: [
          {
            slug: "v8-engine",
            title: "V8 引擎是怎么执行 JS 的",
            description: "预解析、字节码和反馈向量、四层编译、隐藏类、元素种类和字符串表示。",
          },
          {
            slug: "memory-and-gc",
            title: "内存管理和垃圾回收",
            description: "可达性、三色标记、分代回收、写屏障、并发标记和堆快照分析。",
          },
          {
            slug: "module-loading",
            title: "ES Module 的加载过程",
            description: "构建、链接、执行三个阶段，实时绑定、循环依赖和顶层 await。",
          },
          {
            slug: "compilation",
            title: "代码是怎么被编译的",
            description: "词法分析、AST、Babel 插件、语法转换和 polyfill、source map 和压缩。",
          },
          {
            slug: "node-event-loop",
            title: "Node.js 的事件循环",
            description: "六个阶段、nextTick、setImmediate 和线程池。",
          },
        ],
      },
      {
        title: "浏览器进阶",
        level: "advanced",
        items: [
          {
            slug: "browser-architecture",
            title: "浏览器的多进程架构",
            description: "浏览器进程、渲染进程、GPU 进程，站点隔离和渲染进程里的线程。",
          },
          {
            slug: "browser-rendering",
            title: "浏览器渲染原理",
            description: "完整的渲染流水线、分层和合成、重排重绘、关键渲染路径优化。",
          },
          {
            slug: "event-loop-spec",
            title: "事件循环的规范细节",
            description: "任务来源、微任务检查点、渲染时机，以及 Promise 和 await 的微任务轮次。",
          },
          {
            slug: "raf-and-idle",
            title: "requestAnimationFrame 和空闲调度",
            description: "用 rAF 做动画、requestIdleCallback，以及拆分长任务。",
          },
          {
            slug: "observers",
            title: "几个 Observer",
            description: "IntersectionObserver、ResizeObserver、MutationObserver 的用法和场景。",
          },
          {
            slug: "web-worker",
            title: "Web Worker",
            description: "把耗时计算放到另一个线程，通信、数据传递和几种 Worker。",
          },
          {
            slug: "shared-memory",
            title: "SharedArrayBuffer 和 Atomics",
            description: "共享内存、跨源隔离、原子操作、锁和环形缓冲区。",
          },
          {
            slug: "realtime",
            title: "实时通信：轮询、SSE 和 WebSocket",
            description: "轮询、SSE、流式读取和 WebSocket，以及心跳、重连和选型。",
          },
          {
            slug: "frontend-routing",
            title: "前端路由",
            description: "路径匹配和优先级、守卫和重定向、懒加载、竞态、滚动恢复、焦点、Navigation API 和服务器配置。",
          },
          {
            slug: "indexeddb",
            title: "IndexedDB",
            description: "数据库、对象仓库、索引、事务和游标，以及 Promise 封装。",
          },
          {
            slug: "clipboard-and-drag",
            title: "剪贴板和拖拽",
            description: "Clipboard API、复制粘贴事件，原生拖拽和用指针事件实现拖动。",
          },
          {
            slug: "service-worker",
            title: "Service Worker 和离线缓存",
            description: "生命周期、缓存策略、版本更新和离线访问。",
          },
          {
            slug: "web-components",
            title: "Web Components",
            description: "自定义元素、Shadow DOM、插槽和样式隔离。",
          },
          {
            slug: "canvas",
            title: "Canvas 绘图",
            description: "高清屏适配、绘图 API、动画、像素处理、导出图片和点击检测。",
          },
        ],
      },
      {
        title: "二进制和文件",
        level: "advanced",
        items: [
          {
            slug: "binary-data",
            title: "二进制数据",
            description: "ArrayBuffer、TypedArray、DataView、字节序、文本编码和 Base64。",
          },
          {
            slug: "blob-and-file",
            title: "Blob、File 和文件处理",
            description: "选择文件、预览、读取、下载导出、上传进度和大文件分片上传。",
          },
        ],
      },
      {
        title: "调试和性能",
        level: "advanced",
        items: [
          {
            slug: "devtools-and-performance",
            title: "调试和性能分析",
            description: "断点、Console、Network 和 Performance 面板，Performance API 和 Web Vitals。",
          },
        ],
      },
      {
        title: "编程思想",
        level: "advanced",
        items: [
          {
            slug: "functional-programming",
            title: "函数式编程",
            description: "纯函数、不可变数据、声明式和函数组合。",
          },
          {
            slug: "design-patterns",
            title: "常用设计模式",
            description: "单例、工厂、策略、观察者、代理、装饰器和适配器。",
          },
        ],
      },
      {
        title: "手写实现",
        level: "advanced",
        items: [
          {
            slug: "handwritten-basics",
            title: "手写 call、bind、new 和深拷贝",
            description: "通过手写理解 this、原型链和深拷贝。",
          },
          {
            slug: "handwritten-promise",
            title: "手写 Promise",
            description: "按 Promises/A+ 的核心规则实现一个 Promise。",
          },
          {
            slug: "handwritten-utils",
            title: "手写常用工具函数",
            description: "柯里化、发布订阅、并发控制、失败重试和 LRU 缓存。",
          },
        ],
      },
      {
        title: "面试题",
        level: "interview",
        items: [
          {
            slug: "interview-basics",
            title: "类型和基础",
            description: "数据类型、类型转换、变量声明、数组和对象。",
          },
          {
            slug: "interview-core",
            title: "作用域、闭包、this 和原型",
            description: "核心概念和看代码说输出题，以及模块和错误处理。",
          },
          {
            slug: "interview-async",
            title: "异步和事件循环",
            description: "输出顺序题、Promise 和 async/await。",
          },
          {
            slug: "interview-browser",
            title: "浏览器和性能",
            description: "渲染、缓存、事件、存储、内存、安全和跨域。",
          },
          {
            slug: "interview-handwritten",
            title: "手写代码",
            description: "手写题汇总，以及 allSettled、reduce、数组转树等。",
          },
        ],
      },
    ],
  },
  {
    slug: "typescript",
    title: "TypeScript",
    description: "基础类型、对象和函数、泛型、类型编程、型变、tsconfig、声明文件和编译器源码。",
    category: "language",
    badge: "TS",
    color: "bg-blue-600 text-white",
    sections: [
      {
        title: "入门",
        level: "basic",
        items: [
          {
            slug: "getting-started",
            title: "TypeScript 是什么",
            description: "解决什么问题、类型擦除、tsc 和只擦除类型的工具、strict 模式，以及在 JS 项目里逐步引入。",
          },
          {
            slug: "basic-types",
            title: "基础类型",
            description: "原始类型、数组和元组、字面量类型、null 和 undefined，以及 any、unknown、never、void。",
          },
          {
            slug: "type-inference",
            title: "类型推断和类型断言",
            description: "推断规则和拓宽、什么时候写类型、as const、as 和非空断言、satisfies。",
          },
        ],
      },
      {
        title: "对象和函数",
        level: "basic",
        items: [
          {
            slug: "object-types",
            title: "对象类型：interface 和 type",
            description: "可选和只读属性、Record、结构化类型、扩展和复用、interface 和 type 怎么选。",
          },
          {
            slug: "functions",
            title: "函数的类型",
            description: "参数和返回值、对象参数、函数类型、回调的兼容规则、函数重载和断言函数。",
          },
          {
            slug: "union-and-narrowing",
            title: "联合类型和类型收窄",
            description: "各种收窄方式、类型谓词、可辨识联合、穷尽检查、收窄的局限和交叉类型。",
          },
        ],
      },
      {
        title: "类和泛型",
        level: "basic",
        items: [
          {
            slug: "classes-and-enums",
            title: "类和枚举",
            description: "字段和访问修饰符、private 和 #、参数属性、implements、抽象类，以及枚举和它的替代写法。",
          },
          {
            slug: "generics",
            title: "泛型",
            description: "泛型函数和推断、extends 约束、泛型类型和类、const 类型参数、NoInfer 和常见的误用。",
          },
        ],
      },
      {
        title: "类型编程",
        level: "advanced",
        items: [
          {
            slug: "type-operators",
            title: "类型操作符",
            description: "keyof、typeof 和索引访问，从值得到类型，以及它们的组合用法。",
          },
          {
            slug: "mapped-types",
            title: "映射类型",
            description: "映射语法、修饰符的增减、用 as 重映射和过滤键，以及从配置生成类型。",
          },
          {
            slug: "conditional-types",
            title: "条件类型和 infer",
            description: "条件类型、分布式条件类型、infer 的模式匹配、递归，以及在函数里使用的限制。",
          },
          {
            slug: "template-literal-types",
            title: "模板字面量类型",
            description: "拼接和大小写工具、用 infer 拆字符串、路由参数和文案键路径。",
          },
          {
            slug: "utility-types",
            title: "内置工具类型",
            description: "常用工具类型的作用和实现、实际项目里的组合，以及 Omit 的两个坑。",
          },
        ],
      },
      {
        title: "类型系统",
        level: "advanced",
        items: [
          {
            slug: "variance",
            title: "类型兼容性和型变",
            description: "子类型、协变和逆变、方法参数的双变、数组协变的问题，以及 in 和 out 注解。",
          },
        ],
      },
      {
        title: "工程配置",
        level: "advanced",
        items: [
          {
            slug: "tsconfig",
            title: "tsconfig 配置",
            description: "严格检查、语言和模块选项、isolatedModules、paths、输出选项和典型配置。",
          },
          {
            slug: "declaration-files",
            title: "声明文件",
            description: "d.ts 和 @types、declare、给模块补类型、全局声明、环境变量和模块扩展。",
          },
        ],
      },
      {
        title: "整体架构",
        level: "source",
        items: [
          {
            slug: "source-architecture",
            title: "编译器的整体架构",
            description: "TypeScript 7 的 Go 源码结构、五个阶段、并行和检查器池、Program、模块解析，以及怎么读源码。",
          },
        ],
      },
      {
        title: "从文本到符号",
        level: "source",
        items: [
          {
            slug: "source-scanner-parser",
            title: "扫描器和解析器",
            description: "token 和 trivia、重新扫描、递归下降和推测解析、节点的位置、出错恢复，以及 7.0 的重新解析和 JSDoc 重解析。",
          },
          {
            slug: "source-binder",
            title: "绑定器：符号和控制流",
            description: "符号和符号表、声明合并的冲突表、控制流图的节点，以及不可达代码。",
          },
        ],
      },
      {
        title: "类型检查器",
        level: "source",
        items: [
          {
            slug: "source-type-representation",
            title: "检查器：类型是怎么表示的",
            description: "类型编号和标志位、字面量缓存、联合的化简和 7.0 的稳定排序、大小上限、懒计算和循环依赖。",
          },
          {
            slug: "source-assignability",
            title: "检查器：赋值兼容是怎么判断的",
            description: "五种关系、快速判断、结构比较和缓存、递归类型的处理、型变的计算。",
          },
          {
            slug: "source-inference-narrowing",
            title: "检查器：推断和收窄",
            description: "候选的收集和选择、逆变候选、上下文敏感函数的两轮推断，以及沿控制流图的收窄。",
          },
          {
            slug: "source-instantiation",
            title: "泛型实例化和条件类型",
            description: "类型映射器、实例化的缓存和深度上限、条件类型的分布和延迟、尾递归的展开。",
          },
        ],
      },
      {
        title: "输出和编辑器",
        level: "source",
        items: [
          {
            slug: "source-emitter",
            title: "发射器和转换器",
            description: "转换器流水线、target 和降级链、类型擦除、导入省略、私有字段和模块的改写、声明文件。",
          },
          {
            slug: "source-language-service",
            title: "语言服务",
            description: "tsc --lsp 和 LSP、补全悬停跳转重命名的实现、检查器池、快照和缓存，以及插件和内容映射。",
          },
        ],
      },
      {
        title: "实践",
        level: "source",
        items: [
          {
            slug: "source-compiler-api",
            title: "动手用编译器 API",
            description: "7.1 的新 API：原理和释放、只用解析器、用检查器做分析、从类型生成文档、生成代码。",
          },
        ],
      },
      {
        title: "面试题",
        level: "interview",
        items: [
          {
            slug: "interview-ts-basics",
            title: "基础和工程",
            description: "类型基础、对象和函数、联合和收窄、泛型、tsconfig 和声明文件的高频题。",
          },
          {
            slug: "interview-ts-advanced",
            title: "类型编程和手写类型",
            description: "分布式条件类型、infer、型变，以及手写工具类型、元组、字符串和 IsEqual、联合转交叉等经典题。",
          },
        ],
      },
    ],
  },
  // ---------- 计算机基础 ----------
  {
    slug: "network",
    title: "计算机网络",
    description: "分层模型、IP 和路由、TCP、I/O 模型、HTTP、HTTPS、WebSocket、接口设计、缓存、跨域和 Web 安全。",
    category: "cs",
    badge: "Net",
    color: "bg-teal-600 text-white",
    sections: [
      {
        title: "网络基础",
        level: "basic",
        items: [
          {
            slug: "network-layers",
            title: "网络分层模型",
            description: "OSI 七层和 TCP/IP 四层，每层做什么，数据是怎么一层层封装的。",
          },
          {
            slug: "ip-address",
            title: "IP 地址、子网和 NAT",
            description: "IPv4、IPv6、子网和 CIDR、NAT、路由、IP 头部和分片、ICMP、ARP 和 DHCP。",
          },
          {
            slug: "dns",
            title: "DNS 域名解析",
            description: "域名的层级、解析过程、缓存、记录类型和 DNS 调试。",
          },
        ],
      },
      {
        title: "传输层",
        level: "basic",
        items: [
          {
            slug: "tcp-connection",
            title: "TCP 连接：握手和挥手",
            description: "TCP 报文头、三次握手、连接队列、四次挥手、TIME_WAIT，以及粘包和拆包。",
          },
          {
            slug: "udp",
            title: "UDP 和 TCP 的区别",
            description: "UDP 的特点、适用场景，以及和 TCP 的全面对比。",
          },
        ],
      },
      {
        title: "HTTP",
        level: "basic",
        items: [
          {
            slug: "http-messages",
            title: "HTTP 报文、方法和状态码",
            description: "请求和响应的结构、请求方法、幂等性、状态码和 URL。",
          },
          {
            slug: "http-headers",
            title: "常用的 HTTP 头",
            description: "内容协商、Content-Type、分块传输、范围请求和其他常用头。",
          },
          {
            slug: "http-cache",
            title: "HTTP 缓存",
            description: "强缓存、协商缓存、Cache-Control 的指令和缓存策略。",
          },
          {
            slug: "cookie-session-token",
            title: "Cookie、Session 和 Token",
            description: "Cookie 的属性、Session、JWT、双 Token 和 OAuth 2.0。",
          },
          {
            slug: "cors",
            title: "跨域和 CORS",
            description: "同源策略、简单请求和预检请求、带 Cookie 的跨域和其他方案。",
          },
          {
            slug: "https",
            title: "HTTPS 的原理",
            description: "对称和非对称加密、数字签名、证书和 HTTPS 的握手过程。",
          },
        ],
      },
      {
        title: "传输层原理",
        level: "advanced",
        items: [
          {
            slug: "tcp-reliability",
            title: "TCP 的可靠传输和拥塞控制",
            description: "重传、滑动窗口、流量控制、拥塞控制、Nagle 和队头阻塞。",
          },
          {
            slug: "io-models",
            title: "网络 I/O 模型",
            description: "阻塞和非阻塞、select、poll 和 epoll、水平和边缘触发、异步 I/O、Reactor 和 Node.js。",
          },
        ],
      },
      {
        title: "协议演进",
        level: "advanced",
        items: [
          {
            slug: "http-versions",
            title: "HTTP/1.1、HTTP/2 和 HTTP/3",
            description: "长连接、多路复用、头部压缩、QUIC 和连接迁移。",
          },
          {
            slug: "tls-in-depth",
            title: "TLS 握手的细节",
            description: "TLS 1.2 和 1.3 的握手、前向保密、会话恢复、0-RTT、SNI、HSTS。",
          },
          {
            slug: "websocket",
            title: "WebSocket 协议",
            description: "握手和 Sec-WebSocket-Accept、帧格式、掩码、关闭码、代理和扩容，以及安全问题。",
          },
        ],
      },
      {
        title: "网络架构",
        level: "advanced",
        items: [
          {
            slug: "cdn-and-proxy",
            title: "CDN、反向代理和负载均衡",
            description: "CDN 的调度和回源、正向代理和反向代理、四层和七层负载均衡。",
          },
          {
            slug: "proxy-and-tunnel",
            title: "代理、隧道和 VPN",
            description: "HTTP 代理和 CONNECT 隧道、抓包代理、SOCKS5、PAC 和环境变量、VPN、SSH 端口转发。",
          },
          {
            slug: "routing-protocols",
            title: "路由协议：RIP、OSPF 和 BGP",
            description: "自治系统、距离向量和计数到无穷、链路状态、BGP 和路由劫持、Anycast。",
          },
        ],
      },
      {
        title: "安全",
        level: "advanced",
        items: [
          {
            slug: "web-security",
            title: "Web 安全",
            description: "XSS、CSRF、点击劫持、中间人攻击、SSRF 和安全响应头。",
          },
        ],
      },
      {
        title: "实践",
        level: "advanced",
        items: [
          {
            slug: "api-styles",
            title: "REST、RPC 和 GraphQL",
            description: "REST 的设计约定、游标分页和幂等键，gRPC 和 Protocol Buffers，tRPC，GraphQL 和 N+1。",
          },
          {
            slug: "request-lifecycle",
            title: "一次请求的完整过程",
            description: "从输入地址到收到响应，每一步耗时在哪里。",
          },
          {
            slug: "network-performance",
            title: "网络性能优化",
            description: "减少往返、减少体积、利用缓存和调整加载优先级。",
          },
          {
            slug: "network-tools",
            title: "网络调试工具",
            description: "curl、dig、ping、traceroute、openssl、抓包和代理工具。",
          },
        ],
      },
      {
        title: "面试题",
        level: "interview",
        items: [
          {
            slug: "interview-network-basics",
            title: "网络基础和 TCP",
            description: "分层、IP、路由、DNS、TCP、UDP 和 I/O 模型的高频题。",
          },
          {
            slug: "interview-http",
            title: "HTTP 和 HTTPS",
            description: "报文、状态码、缓存、Cookie、HTTP 版本、HTTPS、WebSocket 和接口设计的高频题。",
          },
          {
            slug: "interview-network-practice",
            title: "跨域、安全和性能",
            description: "CORS、Web 安全、CDN、代理和网络性能优化的高频题。",
          },
        ],
      },
    ],
  },
  {
    slug: "algorithms",
    title: "数据结构和算法",
    description: "复杂度、常用数据结构、排序和查找、算法思想和高频算法题。",
    category: "cs",
    badge: "Algo",
    color: "bg-rose-600 text-white",
    sections: [
      {
        title: "入门",
        level: "basic",
        items: [
          {
            slug: "complexity",
            title: "复杂度分析",
            description: "时间和空间复杂度、常见的复杂度、均摊分析，以及 JS 内置方法的开销。",
          },
          {
            slug: "recursion",
            title: "递归",
            description: "基线条件、调用栈、记忆化、递归转迭代和分治的思路。",
          },
        ],
      },
      {
        title: "线性结构",
        level: "basic",
        items: [
          {
            slug: "arrays-and-strings",
            title: "数组和字符串",
            description: "前缀和、差分、原地修改、矩阵操作和字符串的常用处理。",
          },
          {
            slug: "linked-list",
            title: "链表",
            description: "单链表和双链表、虚拟头节点、反转、快慢指针和合并。",
          },
          {
            slug: "stack-and-queue",
            title: "栈和队列",
            description: "括号匹配、撤销重做、表达式求值、队列的实现和限流。",
          },
          {
            slug: "hash-table",
            title: "哈希表",
            description: "哈希函数、冲突处理、扩容，以及计数、分组、两数之和等用法。",
          },
        ],
      },
      {
        title: "树和堆",
        level: "basic",
        items: [
          {
            slug: "binary-tree",
            title: "二叉树和遍历",
            description: "前中后序和层序遍历、递归和迭代写法，以及常见的树操作。",
          },
          {
            slug: "binary-search-tree",
            title: "二叉搜索树",
            description: "查找、插入、删除、验证，AVL 树的旋转、红黑树的规则，以及 B+ 树。",
          },
          {
            slug: "heap",
            title: "堆和优先队列",
            description: "上浮下沉、建堆、Top K、合并有序序列和数据流的中位数。",
          },
        ],
      },
      {
        title: "基础算法",
        level: "basic",
        items: [
          {
            slug: "sorting",
            title: "排序算法",
            description: "冒泡、插入、希尔、归并、快速、堆排序，计数、桶和基数排序，稳定性和 JS 的 sort。",
          },
          {
            slug: "binary-search",
            title: "二分查找",
            description: "查找边界的写法、旋转数组，以及二分答案。",
          },
          {
            slug: "bit-manipulation",
            title: "位运算",
            description: "JS 位运算的 32 位限制、常用技巧、异或、位掩码和枚举子集。",
          },
          {
            slug: "math-algorithms",
            title: "常用的数学算法",
            description: "最大公约数、质数筛、取模和快速幂、大数运算、组合数、蓄水池抽样、按权重随机和进制转换。",
          },
        ],
      },
      {
        title: "算法思想",
        level: "advanced",
        items: [
          {
            slug: "divide-and-conquer",
            title: "分治",
            description: "主定理、逆序对、最大子数组和、合并 K 个有序链表和给表达式加括号。",
          },
          {
            slug: "two-pointers-and-sliding-window",
            title: "双指针和滑动窗口",
            description: "相向和同向双指针，固定和可变长度的滑动窗口。",
          },
          {
            slug: "backtracking",
            title: "回溯",
            description: "决策树、排列、组合、子集、剪枝和去重，以及 N 皇后。",
          },
          {
            slug: "greedy",
            title: "贪心",
            description: "贪心的正确性、区间调度、跳跃游戏，以及贪心失效的情况。",
          },
          {
            slug: "dynamic-programming",
            title: "动态规划",
            description: "状态和转移方程、记忆化和递推、背包、最长子序列和编辑距离。",
          },
          {
            slug: "dynamic-programming-advanced",
            title: "动态规划进阶",
            description: "空间压缩、还原方案、股票系列的状态机、区间 DP、状态压缩和树形 DP。",
          },
        ],
      },
      {
        title: "图",
        level: "advanced",
        items: [
          {
            slug: "graph",
            title: "图的表示和遍历",
            description: "邻接表、BFS 和 DFS、岛屿数量、环检测和拓扑排序。",
          },
          {
            slug: "shortest-path",
            title: "最短路径和最小生成树",
            description: "BFS、Dijkstra、Bellman-Ford、Floyd，以及 Kruskal 和 Prim。",
          },
          {
            slug: "union-find",
            title: "并查集",
            description: "路径压缩、按大小合并，以及连通分量和冗余连接。",
          },
        ],
      },
      {
        title: "进阶结构",
        level: "advanced",
        items: [
          {
            slug: "trie",
            title: "字典树",
            description: "插入、查找、前缀补全和敏感词过滤。",
          },
          {
            slug: "string-matching",
            title: "字符串匹配",
            description: "暴力匹配、KMP 和 next 数组、Rabin-Karp 和前缀哈希，以及其他字符串算法。",
          },
          {
            slug: "segment-tree-and-fenwick",
            title: "线段树和树状数组",
            description: "lowbit 和树状数组、线段树、懒标记、离散化计数，以及虚拟列表里的应用。",
          },
          {
            slug: "monotonic-stack-queue",
            title: "单调栈和单调队列",
            description: "下一个更大元素、柱状图最大矩形、接雨水和滑动窗口最大值。",
          },
          {
            slug: "lfu-bloom-skiplist",
            title: "LFU、布隆过滤器和跳表",
            description: "O(1) 的 LFU 缓存、布隆过滤器的原理和参数、跳表的实现，以及它们在实际系统里的用法。",
          },
        ],
      },
      {
        title: "前端里的算法",
        level: "advanced",
        items: [
          {
            slug: "frontend-algorithms",
            title: "前端里的算法",
            description: "虚拟 DOM 的 diff、最长递增子序列、树形数据处理、虚拟列表和模糊匹配。",
          },
        ],
      },
      {
        title: "面试题",
        level: "interview",
        items: [
          {
            slug: "interview-algo-linear",
            title: "数组、链表、栈和哈希",
            description: "线性结构、位运算和字符串匹配的高频算法题。",
          },
          {
            slug: "interview-algo-tree",
            title: "树、堆和图",
            description: "树、平衡树、堆、图和区间查询的高频算法题。",
          },
          {
            slug: "interview-algo-paradigms",
            title: "双指针、回溯、贪心、动态规划和分治",
            description: "算法思想类的高频算法题，包括状态机、区间、树形 DP 和分治。",
          },
        ],
      },
    ],
  },
  // ---------- 后端 ----------
  {
    slug: "nodejs",
    title: "Node.js",
    description: "运行时、模块、文件和网络。",
    category: "backend",
    badge: "Node",
    color: "bg-green-600 text-white",
    sections: [],
  },
  {
    slug: "database",
    title: "数据库",
    description: "SQL、MySQL、Redis 和数据建模。",
    category: "backend",
    badge: "DB",
    color: "bg-cyan-600 text-white",
    sections: [],
  },
  {
    slug: "python",
    title: "Python",
    description: "语法、常用库和脚本。",
    category: "backend",
    badge: "Py",
    color: "bg-yellow-300 text-blue-800",
    sections: [],
  },
  // ---------- DevOps / 工具 ----------
  {
    slug: "git",
    title: "Git",
    description: "分支、合并、回退和协作流程。",
    category: "devops",
    badge: "Git",
    color: "bg-orange-600 text-white",
    sections: [],
  },
  {
    slug: "docker",
    title: "Docker",
    description: "镜像、容器和 Compose。",
    category: "devops",
    badge: "Dk",
    color: "bg-sky-600 text-white",
    sections: [],
  },
  {
    slug: "linux",
    title: "Linux",
    description: "常用命令、Shell 和服务器运维。",
    category: "devops",
    badge: "$_",
    color: "bg-neutral-800 text-amber-300",
    sections: [],
  },
  // ---------- AI ----------
  {
    slug: "prompt",
    title: "提示词",
    description: "提示词和上下文的写法。",
    category: "ai",
    badge: "Pr",
    color: "bg-violet-500 text-white",
    sections: [],
  },
  {
    slug: "agent",
    title: "Agent",
    description: "Agent、工具调用和工作流。",
    category: "ai",
    badge: "Ag",
    color: "bg-fuchsia-500 text-white",
    sections: [],
  },
  // ---------- 使用说明 ----------
  {
    slug: "guide",
    title: "使用说明",
    description: "文档站怎么组织、怎么新增文档、MDX 怎么写。",
    category: "guide",
    badge: "?",
    color:
      "bg-neutral-200 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-100",
    sections: [
      {
        title: "入门",
        items: [
          {
            slug: "getting-started",
            title: "快速开始",
            description: "文档是怎么组织的，以及如何新增文档和技术。",
          },
          {
            slug: "project-structure",
            title: "项目结构",
            description: "code-haven 各个目录和关键文件的作用。",
          },
        ],
      },
      {
        title: "写作",
        items: [
          {
            slug: "writing-mdx",
            title: "MDX 写作指南",
            description: "标题、列表、表格、代码块和组件在页面上的效果。",
          },
        ],
      },
    ],
  },
];

/** 按目录顺序排好的全部文档 */
export const allDocs: DocEntry[] = techs.flatMap((tech) =>
  tech.sections.flatMap((section) =>
    section.items.map((doc) => ({
      ...doc,
      key: `${tech.slug}/${doc.slug}`,
      href: `/docs/${tech.slug}/${doc.slug}`,
      tech,
      section,
      level: section.level,
    }))
  )
);

export function getTech(slug: string): Tech | undefined {
  return techs.find((tech) => tech.slug === slug);
}

export function getCategory(id: CategoryId): Category | undefined {
  return categories.find((category) => category.id === id);
}

export function countDocs(tech: Tech): number {
  return tech.sections.reduce((total, section) => total + section.items.length, 0);
}

export type LevelGroup = { level?: DocLevel; sections: DocSection[] };

/** 把相邻的、层级相同的分组合在一起，跳过空分组 */
export function getLevelGroups(tech: Tech): LevelGroup[] {
  const groups: LevelGroup[] = [];
  for (const section of tech.sections) {
    if (section.items.length === 0) continue;
    const last = groups.at(-1);
    if (last && last.level === section.level) last.sections.push(section);
    else groups.push({ level: section.level, sections: [section] });
  }
  return groups;
}

/** 按方向分组的技术，跳过没有技术的方向 */
export function getTechsByCategory(): { category: Category; techs: Tech[] }[] {
  return categories
    .map((category) => ({
      category,
      techs: techs.filter((tech) => tech.category === category.id),
    }))
    .filter((group) => group.techs.length > 0);
}

export function getDoc(techSlug: string, slug: string): DocEntry | undefined {
  return allDocs.find((doc) => doc.tech.slug === techSlug && doc.slug === slug);
}

/** 上一篇、下一篇只在同一个技术里找 */
export function getAdjacentDocs(
  techSlug: string,
  slug: string
): { prev?: DocEntry; next?: DocEntry } {
  const list = allDocs.filter((doc) => doc.tech.slug === techSlug);
  const index = list.findIndex((doc) => doc.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? list[index - 1] : undefined,
    next: index < list.length - 1 ? list[index + 1] : undefined,
  };
}

/** 从 /docs/<技术>/... 里取出技术的 slug */
export function techSlugFromPath(pathname: string | null): string | undefined {
  const parts = (pathname ?? "").split("/");
  return parts[1] === "docs" && parts[2] ? parts[2] : undefined;
}
