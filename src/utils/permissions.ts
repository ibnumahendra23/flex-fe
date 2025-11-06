import { PermissionAction, PermissionLeaf, PermissionTree } from "@/zustand/types/profileT";

export type PermissionPath = string | readonly string[];

export type PermissionDescriptor = {
    path: PermissionPath;
    action?: PermissionAction;
};

export type PermissionConfig = PermissionDescriptor | PermissionPath;

const PERMISSION_ACTIONS: PermissionAction[] = ["create", "read", "update", "delete"];

export function normalizePermissionPath(path: PermissionPath): string[] {
    if (Array.isArray(path)) return [...path];
    return path.split(".").filter(Boolean);
}

export function isPermissionLeaf(value: unknown): value is PermissionLeaf {
    if (!value || typeof value !== "object") return false;
    return PERMISSION_ACTIONS.every((action) => typeof (value as Record<string, unknown>)[action] === "boolean");
}

function resolveLeaf(tree: PermissionTree | PermissionLeaf, segments: string[]): PermissionLeaf | undefined {
    if (segments.length === 0) {
        return isPermissionLeaf(tree) ? tree : undefined;
    }

    if (!tree || typeof tree !== "object") return undefined;
    const [head, ...rest] = segments;
    const next = (tree as PermissionTree)[head];
    if (!next) return undefined;

    if (rest.length === 0) {
        return isPermissionLeaf(next) ? next : undefined;
    }

    if (isPermissionLeaf(next)) return undefined;
    return resolveLeaf(next, rest);
}

export function hasPermission(tree: PermissionTree, descriptor: PermissionConfig, overrideAction?: PermissionAction): boolean {
    const { path, action } = coerceDescriptor(descriptor, overrideAction);
    const segments = normalizePermissionPath(path);
    const leaf = resolveLeaf(tree, segments);
    if (!leaf) return false;
    return leaf[action];
}

export function coerceDescriptor(descriptor: PermissionDescriptor | PermissionPath, overrideAction?: PermissionAction): PermissionDescriptor {
    if (typeof descriptor === "string" || Array.isArray(descriptor)) {
        return { path: descriptor, action: overrideAction ?? "read" };
    }
    return {
        path: descriptor.path,
        action: overrideAction ?? descriptor.action ?? "read",
    };
}
