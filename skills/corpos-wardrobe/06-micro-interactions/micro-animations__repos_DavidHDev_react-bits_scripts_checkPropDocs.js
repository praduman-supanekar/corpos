/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/checkPropDocs.js */
/* eslint-env node */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VARIANTS = ['content', 'tailwind', 'ts-default', 'ts-tailwind'];
// These components forward their props to an implementation or merge a config.
const IMPLEMENTATIONS = {};

const walk = (node, visit) => {
  visit(node);
  ts.forEachChild(node, child => walk(child, visit));
};

function scalar(node, declarations, seen = new Set()) {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const value = scalar(node.operand, declarations, seen);
    return typeof value === 'number' ? -value : undefined;
  }
  if (ts.isIdentifier(node) && !seen.has(node.text)) {
    return scalar(declarations.get(node.text), declarations, new Set([...seen, node.text]));
  }
  return undefined;
}

function parse(file) {
  const ast = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  if (ast.parseDiagnostics.length) throw new Error(`Cannot parse ${file}: ${ast.parseDiagnostics[0].messageText}`);
  const declarations = new Map();
  for (const statement of ast.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) declarations.set(declaration.name.text, declaration.initializer);
      }
    } else if (ts.isFunctionDeclaration(statement) && statement.name) {
      declarations.set(statement.name.text, statement);
    }
  }
  return { ast, declarations };
}

function unwrap(node, declarations, seen = new Set()) {
  if (!node) return undefined;
  if (ts.isIdentifier(node) && !seen.has(node.text)) {
    return unwrap(declarations.get(node.text), declarations, new Set([...seen, node.text]));
  }
  if (ts.isCallExpression(node) && /^(React\.)?(memo|forwardRef)$/.test(node.expression.getText())) {
    return unwrap(node.arguments[0], declarations, seen);
  }
  return node;
}

export function readSourceDefaults(file, name) {
  const { declarations } = parse(file);
  const implementation = unwrap(declarations.get(IMPLEMENTATIONS[name] || name), declarations);
  if (!implementation) throw new Error(`Cannot find component ${name} in ${file}`);
  const defaults = new Map();
  const record = (key, node) => {
    const value = scalar(node, declarations);
    if (value !== undefined) defaults.set(key, value);
  };
  if (ts.isObjectLiteralExpression(implementation)) {
    for (const prop of implementation.properties) {
      if (ts.isPropertyAssignment(prop)) record(prop.name.getText(), prop.initializer);
    }
    return defaults;
  }
  const parameter = implementation.parameters?.[0];
  let binding = parameter?.name;
  if (binding && ts.isIdentifier(binding)) {
    const propsName = binding.text;
    binding = undefined;
    // Only a direct destructure from this component's props is a public default.
    for (const statement of implementation.body?.statements || []) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isObjectBindingPattern(declaration