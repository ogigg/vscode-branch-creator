import * as vscode from "vscode";
import { createBranch } from "./commands/create-branch";

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand(
    "branchCreator.createBranch",
    createBranch,
  );

  context.subscriptions.push(disposable);
}

export function deactivate(): void {}
