# Contributing to Post-Discharge Follow-up Call System

We welcome contributions and suggestions. Most contributions require you to agree to a
Contributor License Agreement (CLA) declaring that you have the right to, and actually do, grant us
the rights to use your contribution. For details, visit https://cla.opensource.microsoft.com.

When you submit a pull request, a CLA bot will automatically determine whether you need to provide
a CLA and decorate the PR appropriately (e.g., status check, comment). Simply follow the instructions
provided by the bot. You will only need to do this once across all repos using our CLA.

This project has adopted the [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/).
For more information see the [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) or
contact [opencode@microsoft.com](mailto:opencode@microsoft.com) with any additional questions or comments.

## How to Contribute

- [Report Issues](#report-issues)
- [Request Features](#request-features)
- [Submit Pull Requests](#submit-pull-requests)
- [Development Setup](#development-setup)

### Report Issues

If you find a bug or a problem with the documentation, [open an issue](../../issues) on GitHub. Include:

- Steps to reproduce the problem
- Expected vs. actual behavior
- Relevant logs or error messages (redact any secrets or connection strings)
- Your Node.js version (`node -v`) and OS

### Request Features

[Open an issue](../../issues) describing the feature you'd like and why it would be useful. For larger changes, please discuss before starting work.

### Submit Pull Requests

1. Fork the repository
2. Create a feature branch from `main`: `git checkout -b feature/my-change`
3. Make your changes and test locally (see [Development Setup](#development-setup))
4. Commit with a clear message describing the change
5. Push and open a pull request against `main`

### Development Setup

```bash
cd CallAutomation_OutboundCalling
npm install
cp .env.example .env
# Fill in .env with your Azure resource values (see README)
npm run dev
```

**Important:** Never commit `.env` files or any secrets. The `.gitignore` is configured to exclude them.
* **Suggest a Fix** - if you can't fix the bug yourself, perhaps you can point to what might be
  causing the problem (line of code or commit)

You can file new issues by providing the above information at the corresponding repository's issues link: https://github.com/[organization-name]/[repository-name]/issues/new].

### <a name="submit-pr"></a> Submitting a Pull Request (PR)
Before you submit your Pull Request (PR) consider the following guidelines:

* Search the repository (https://github.com/[organization-name]/[repository-name]/pulls) for an open or closed PR
  that relates to your submission. You don't want to duplicate effort.

* Make your changes in a new git fork:

* Commit your changes using a descriptive commit message
* Push your fork to GitHub:
* In GitHub, create a pull request
* If we suggest changes then:
  * Make the required updates.
  * Rebase your fork and force push to your GitHub repository (this will update your Pull Request):

    ```shell
    git rebase master -i
    git push -f
    ```

That's it! Thank you for your contribution!
