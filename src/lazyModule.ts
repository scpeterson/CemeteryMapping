import { lazy, type ComponentType, type ElementType, type ComponentProps } from "react";
import { ModuleRecovery } from "./ModuleRecovery";

// Vite rethrows preload failures into the import promise. Cancelling vite:preloadError
// globally would leave named-export adapters trying to read an undefined module.
export function lazyModule<T extends Exclude<ElementType, string>>(
  load: () => Promise<{ default: T }>,
) {
  return lazy<ComponentType<ComponentProps<T>>>(async () => {
    try {
      return await load();
    } catch (error) {
      if (
        error instanceof Error &&
        /^(Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS for )/iu.test(
          error.message,
        )
      )
        return { default: ModuleRecovery };
      throw error;
    }
  });
}
