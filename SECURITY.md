# Security policy

Thank you for helping keep SysDraw and its learners safe.

## Supported versions

Security fixes are made for the latest `main` branch and the live site, [https://sysdraw.taqnik.in](https://sysdraw.taqnik.in). Older commits, forks, and other branches are not supported. Please check whether the problem exists on `main` or the live site if you can do so safely.

## Reporting a vulnerability

**Please don't open a public issue for a security problem.**

- Use **Report a vulnerability** on the repository's [Security tab](https://github.com/Xdev200/SysDraw/security/advisories/new), if GitHub private vulnerability reporting is available there.
- Otherwise, email **xdev200200@gmail.com** with the subject **SysDraw security report**.

Include what you found, the page or file affected, steps to reproduce, and the impact you expect. You can include a proof of concept, but remove any personal data.

xdev200 maintains the project and will try to acknowledge your report within seven days. We'll keep you updated as we investigate and fix it, and agree with you on when to disclose it. We're a small project, so please bear with us if a fix takes a little longer.

## Scope

In scope:

- The code in this repository and the live site at https://sysdraw.taqnik.in.
- Cross-site scripting, including through imported designs, custom scenarios, shared links, or lesson rendering.
- Ways around the Content Security Policy.
- Loss, corruption, or exposure of learners' saved designs and progress.
- Unexpected transmission of learner data to another service.

Out of scope:

- Vulnerabilities in GitHub, the hosting provider, or other third-party services, unless SysDraw's own use of them creates the problem. Report those to the provider.
- Third-party forks and deployments.
- Social engineering, spam, and denial-of-service testing.
- Scanner reports with no demonstrated impact.

While investigating, don't access other people's data, damage the live site, or disrupt other users.
