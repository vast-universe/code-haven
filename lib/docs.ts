export type DocMeta = {
  /** 对应 content/docs/<slug>.mdx，也是访问路径 /docs/<slug> */
  slug: string;
  title: string;
  description: string;
};

export type DocSection = {
  title: string;
  items: DocMeta[];
};

// 文档目录：分组和顺序就是左侧菜单、搜索结果和上一篇/下一篇的顺序。
// 新增文档：在 content/docs/ 下新建 <slug>.mdx，再在对应分组的 items 里登记一项。
export const docSections: DocSection[] = [
  {
    title: "入门",
    items: [
      {
        slug: "getting-started",
        title: "快速开始",
        description: "文档是怎么组织的，以及如何新增一篇文档。",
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
        description: "标题、列表、代码块、引用和组件在页面上的效果。",
      },
    ],
  },
];

/** 按菜单顺序排好的全部文档 */
export const docs: DocMeta[] = docSections.flatMap((section) => section.items);

export function getDoc(slug: string): DocMeta | undefined {
  return docs.find((doc) => doc.slug === slug);
}

export function getDocSection(slug: string): DocSection | undefined {
  return docSections.find((section) =>
    section.items.some((doc) => doc.slug === slug)
  );
}

export function getAdjacentDocs(slug: string): {
  prev?: DocMeta;
  next?: DocMeta;
} {
  const index = docs.findIndex((doc) => doc.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? docs[index - 1] : undefined,
    next: index < docs.length - 1 ? docs[index + 1] : undefined,
  };
}
