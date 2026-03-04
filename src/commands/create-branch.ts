import * as vscode from "vscode";
import { GitService } from "../git/git-service";
import { BranchPrefix, buildBranchName } from "../utils/branch-name";

const TICKET_PATTERN = /^NXS-\d+$/;

export async function createBranch(): Promise<void> {
  // Step 1/3: Ticket number
  const ticket = await vscode.window.showInputBox({
    title: ": Create Branch (1/3)",
    prompt: "Enter the ticket number",
    placeHolder: "NXS-1003",
    validateInput(value) {
      const trimmed = value.trim().toUpperCase();
      if (!TICKET_PATTERN.test(trimmed)) {
        return "Ticket must match the format NXS-<number> (e.g., NXS-1003)";
      }
      return undefined;
    },
  });

  if (!ticket) {
    return;
  }

  // Step 2/3: Branch prefix
  const prefixItems: vscode.QuickPickItem[] = [
    { label: "bugfix", description: "Bug fix branch" },
    { label: "feature", description: "New feature branch" },
  ];

  const selectedPrefix = await vscode.window.showQuickPick(prefixItems, {
    title: ": Create Branch (2/3)",
    placeHolder: "Select branch prefix",
  });

  if (!selectedPrefix) {
    return;
  }

  const prefix = selectedPrefix.label as BranchPrefix;

  // Step 3/3: Source branch
  const sourceBranch = await vscode.window.showInputBox({
    title: ": Create Branch (3/3)",
    prompt: "Source branch to create from",
    value: "develop",
    validateInput(value) {
      if (!value.trim()) {
        return "Source branch cannot be empty";
      }
      return undefined;
    },
  });

  if (!sourceBranch) {
    return;
  }

  const branchName = buildBranchName(prefix, ticket);

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: `Creating branch ${branchName}...`,
      cancellable: false,
    },
    async (progress) => {
      const git = new GitService();

      try {
        progress.report({ message: `Checking out ${sourceBranch}...` });
        await git.checkoutAndPull(sourceBranch);

        progress.report({ message: `Creating ${branchName}...` });
        await git.createAndCheckoutBranch(branchName);

        vscode.window.showInformationMessage(
          `Branch ${branchName} created and checked out.`,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        vscode.window.showErrorMessage(`Failed to create branch: ${message}`);
      }
    },
  );
}
