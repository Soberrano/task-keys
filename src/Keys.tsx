import React, { useState, useEffect, useMemo, KeyboardEvent } from 'react';
import { IItem } from './index';

interface EditableItem extends IItem {
    isEditing: boolean;
    tempName: string;
}

export function Keys(props: { initialData: IItem[]; sorting: 'ASC' | 'DESC' }) {
    const { initialData, sorting } = props;

    const [items, setItems] = useState<EditableItem[]>(() =>
        initialData.map((item) => ({
            ...item,
            isEditing: false,
            tempName: item.name,
        })),
    );
    useEffect(() => {
        setItems((prevItems) => {
            const editingMap = new Map(
                prevItems
                    .filter((item) => item.isEditing)
                    .map((item) => [item.id, item.tempName]),
            );

            return initialData.map((item) => {
                const tempName = editingMap.get(item.id);
                return {
                    ...item,
                    isEditing: tempName !== undefined,
                    tempName: tempName || item.name,
                };
            });
        });
    }, [initialData]);
    const sortedItems = useMemo(() => {
        return [...items].sort((a, b) =>
            sorting === 'ASC' ? a.id - b.id : b.id - a.id,
        );
    }, [items, sorting]);

    const startEditing = (id: number) => {
        setItems(
            items.map((item) =>
                item.id === id
                    ? { ...item, isEditing: true, tempName: item.name }
                    : item,
            ),
        );
    };

    const handleChange = (id: number, value: string) => {
        setItems(
            items.map((item) =>
                item.id === id ? { ...item, tempName: value } : item,
            ),
        );
    };

    const saveEdit = (id: number) => {
        setItems(
            items.map((item) =>
                item.id === id
                    ? { ...item, isEditing: false, name: item.tempName }
                    : item,
            ),
        );
    };

    const cancelEdit = (id: number) => {
        setItems(
            items.map((item) =>
                item.id === id
                    ? { ...item, isEditing: false, tempName: item.name }
                    : item,
            ),
        );
    };

    const handleKeyDown = (id: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            saveEdit(id);
        } else if (e.key === 'Escape') {
            cancelEdit(id);
        }
    };

    const handleBlur = (id: number) => {
        saveEdit(id);
    };

    return (
        <div>
            {sortedItems.map((item) => (
                <div key={item.id}>
                    {item.isEditing ? (
                        <input
                            value={item.tempName}
                            onChange={(e) =>
                                handleChange(item.id, e.target.value)
                            }
                            onKeyDown={(e) => handleKeyDown(item.id, e)}
                            onBlur={() => handleBlur(item.id)}
                            autoFocus
                        />
                    ) : (
                        <div onClick={() => startEditing(item.id)}>
                            {item.name}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
