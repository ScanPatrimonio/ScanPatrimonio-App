
"use client";

import type { ImageData } from "@/types";
import { db } from "@/db/db";

// All functions now use the central `db` instance from `db.ts`

export const saveImage = async (id: string, data: Partial<ImageData>): Promise<void> => {
    await db.imagens.put({ id, ...data });
};

export const loadImage = async (id: string): Promise<ImageData | null> => {
    const image = await db.imagens.get(id);
    return image || null;
};

export const deleteImage = async (id: string): Promise<void> => {
    await db.imagens.delete(id);
};

export const clearAllImages = async (): Promise<void> => {
    await db.imagens.clear();
}

export const getAllImages = async (): Promise<ImageData[]> => {
    return db.imagens.toArray();
};
