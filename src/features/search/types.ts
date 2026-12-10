export type SearchItem = {
  title: string;
  description?: string;
  href: string;
};

export type SearchGroup = {
  heading: string;
  items: SearchItem[];
};
