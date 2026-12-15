import type { Config } from "stylelint";

import stylelintConfig from "./src/configs/stylelint.ts";

export default { ...stylelintConfig } satisfies Config;