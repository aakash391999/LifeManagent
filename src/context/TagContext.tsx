import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Tag {
    id: string;
    name: string;
    color: string;
    count: number;
}

interface TagContextType {
    tags: Tag[];
    addTag: (name: string, color?: string) => Promise<Tag>;
    updateTag: (id: string, updates: Partial<Tag>) => Promise<void>;
    deleteTag: (id: string) => Promise<void>;
    getTags: () => Tag[];
}

const TagContext = createContext<TagContextType | undefined>(undefined);

export const TagProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [tags, setTags] = useState<Tag[]>([]);

    useEffect(() => {
        loadTags();
    }, []);

    const loadTags = async () => {
        try {
            const storedTags = await AsyncStorage.getItem('user_tags');
            if (storedTags) {
                setTags(JSON.parse(storedTags));
            }
        } catch (error) {
            console.error('Failed to load tags', error);
        }
    };

    const saveTags = async (newTags: Tag[]) => {
        try {
            await AsyncStorage.setItem('user_tags', JSON.stringify(newTags));
            setTags(newTags);
        } catch (error) {
            console.error('Failed to save tags', error);
        }
    };

    const addTag = async (name: string, color: string = '#2196F3'): Promise<Tag> => {
        const existing = tags.find(t => t.name.toLowerCase() === name.toLowerCase());
        if (existing) return existing;

        const newTag: Tag = {
            id: Date.now().toString(),
            name,
            color,
            count: 0
        };

        const updatedTags = [...tags, newTag];
        await saveTags(updatedTags);
        return newTag;
    };

    const updateTag = async (id: string, updates: Partial<Tag>) => {
        const updatedTags = tags.map(tag =>
            tag.id === id ? { ...tag, ...updates } : tag
        );
        await saveTags(updatedTags);
    };

    const deleteTag = async (id: string) => {
        const updatedTags = tags.filter(tag => tag.id !== id);
        await saveTags(updatedTags);
    };

    const getTags = () => tags;

    return (
        <TagContext.Provider value={{ tags, addTag, updateTag, deleteTag, getTags }}>
            {children}
        </TagContext.Provider>
    );
};

export const useTags = () => {
    const context = useContext(TagContext);
    if (!context) {
        throw new Error('useTags must be used within a TagProvider');
    }
    return context;
};
