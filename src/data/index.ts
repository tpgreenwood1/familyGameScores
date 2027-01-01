import { createDexieRepository } from "./dexieRepository";
import type { Repository } from "./repository";

export const repository: Repository = createDexieRepository();
