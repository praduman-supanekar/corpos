/* SOURCE: genome-vault/color-grading/repos/catppuccin_catppuccin/resources/generate/main.ts */
import { generateReadme } from "./readme.ts";
import { getCategories, getPorts, getUserstyles } from "./data.ts";
import { generatePorcelain } from "./porcelain.ts";

const main = async () => {
  const portsData = await getPorts();
  const userstylesData = await getUserstyles();
  const categoriesData = await getCategories();
  await generatePorcelain(portsData, categoriesData, userstylesData);
  await generateReadme(portsData, userstylesData);
};

await main();