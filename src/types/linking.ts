export type LinkableItemType = 'note' | 'task' | 'expense' | 'habit';

export interface LinkableItem {
    id: string;
    type: LinkableItemType;
    title: string;
    preview?: string;
    metadata?: any;
}

// Regex to match [[Title]] pattern
export const WIKI_LINK_REGEX = /\[\[(.*?)\]\]/g;

export interface SearchResult extends LinkableItem {
    matchType: 'title' | 'content' | 'tag';
    score: number;
}
