import * as vscode from 'vscode';

interface GitExtension {
  getAPI(version: 1): GitAPI;
}

interface GitAPI {
  repositories: Repository[];
}

interface Repository {
  rootUri: vscode.Uri;
  state: { HEAD?: { name?: string } };
  checkout(branchName: string): Promise<void>;
  pull(): Promise<void>;
  createBranch(name: string, checkout: boolean): Promise<void>;
}

export class GitService {
  private api: GitAPI | undefined;

  async getAPI(): Promise<GitAPI> {
    if (this.api) {
      return this.api;
    }

    const gitExtension = vscode.extensions.getExtension<GitExtension>('vscode.git');
    if (!gitExtension) {
      throw new Error('Git extension not found. Please install the built-in Git extension.');
    }

    if (!gitExtension.isActive) {
      await gitExtension.activate();
    }

    this.api = gitExtension.exports.getAPI(1);
    return this.api;
  }

  private async getRepository(): Promise<Repository> {
    const api = await this.getAPI();

    if (api.repositories.length === 0) {
      throw new Error('No git repository found. Please open a folder with a git repository.');
    }

    if (api.repositories.length === 1) {
      return api.repositories[0];
    }

    // Multi-root: prefer the repo containing the active editor file
    const activeUri = vscode.window.activeTextEditor?.document.uri;
    if (activeUri) {
      const match = api.repositories.find(repo =>
        activeUri.fsPath.startsWith(repo.rootUri.fsPath)
      );
      if (match) {
        return match;
      }
    }

    return api.repositories[0];
  }

  async checkoutAndPull(sourceBranch: string): Promise<void> {
    const repo = await this.getRepository();
    await repo.checkout(sourceBranch);
    await repo.pull();
  }

  async createAndCheckoutBranch(branchName: string): Promise<void> {
    const repo = await this.getRepository();
    await repo.createBranch(branchName, true);
  }
}
