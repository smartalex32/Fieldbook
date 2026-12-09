const source = (label, url) => ({ label, url });

export const maintenance = source('IEEE Computer Society · SWEBOK v4.0a, August 2026, chapter 7, pp. 7-1–7-15', 'https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf');
export const sei = (section) => source('Seacord, Plakosh and Lewis · Modernizing Legacy Systems (2003), contents for ' + section, 'https://www.informit.com/store/modernizing-legacy-systems-software-technologies-engineering-9780321118844#bss0f8fc8f7-6d8d-4816-9b68-458cbd7149e6');
export const strangler = source('Martin Fowler · Strangler Fig', 'https://martinfowler.com/bliki/StranglerFigApplication.html');
export const abstraction = source('Martin Fowler · Branch By Abstraction', 'https://martinfowler.com/bliki/BranchByAbstraction.html');
export const overlap = source('Danilo Sato · Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html');
export const jdk = source('Oracle JDK Migration Guide · Release 25, Preparing for Migration', 'https://docs.oracle.com/en/java/javase/25/migrate/preparing-migration.html');
export const decimal = source('Java SE 25 API Specification · BigDecimal.setScale(int, RoundingMode)', 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html#setScale(int,java.math.RoundingMode)');
export const rounding = source('Java SE 25 API Specification · RoundingMode', 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/RoundingMode.html');
export const typescript = source('TypeScript Handbook · Migrating from JavaScript', 'https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html');
export const checkJs = source('TypeScript TSConfig Reference · checkJs', 'https://www.typescriptlang.org/tsconfig/#checkJs');
export const nullish = source('TypeScript 3.7 release notes · Nullish coalescing', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html#nullish-coalescing');
export const nodeTypes = source('Node.js 24 Documentation · Type stripping', 'https://nodejs.org/download/release/latest-v24.x/docs/api/typescript.html#type-stripping');
export const packages = source('Node.js 24 Documentation · Modules and packages', 'https://nodejs.org/download/release/latest-v24.x/docs/api/packages.html');
export const postgres = source('PostgreSQL 17 Documentation · ALTER TABLE, constraint validation', 'https://www.postgresql.org/docs/17/sql-altertable.html');
export const deprecation = source('RFC 9745 · The Deprecation HTTP Response Header Field, sections 2 and 4', 'https://www.rfc-editor.org/rfc/rfc9745');
