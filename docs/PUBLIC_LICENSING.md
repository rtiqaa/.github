# Public licensing | تراخيص المشاريع العامة

Rtiqa publishes projects with repository-specific licensing. This public guidance is not a new license grant and does not alter existing rights. The license and notices applicable to a particular work and revision control that work.

## Current public repository inventory (2026-12-10)

| Repository | Observed root license |
| --- | --- |
| [rtiqa](https://github.com/rtiqaa/rtiqa) | [MIT](https://github.com/rtiqaa/rtiqa/blob/main/LICENSE) |
| [rtiqa-global](https://github.com/rtiqaa/rtiqa-global) | [Apache-2.0](https://github.com/rtiqaa/rtiqa-global/blob/main/LICENSE) |
| [rtiqaa-platform](https://github.com/rtiqaa/rtiqaa-platform) | No standard root license identified; no organization-wide open-source grant is implied |
| [.github](https://github.com/rtiqaa/.github) | No standard root license identified; public organization documentation |

This is a root-file inventory, not an ownership or all-file license certification. Public availability does not alone make a project open source. GitHub's terms, third-party licenses and previously granted rights continue to apply.

For future independent works, choose a license only after checking ownership, contribution rights, dependency compatibility and intended distribution. Apache-2.0 may suit interoperable libraries; a copyleft license such as AGPL-3.0 may suit eligible independent software intended to remain open. No existing work is relicensed by this guidance. Open-source licensing permits commercial use.

## Review and automation

The [machine-readable baseline](public-license-baseline.json) records observed root notice blob IDs and the license expressions declared in the public platform's npm lockfile. The observed npm expressions are not an approved-license list. New or missing declarations, changed root notices and unavailable data require review. The workflow uses only fixed public targets and no cross-repository credentials; it checks their current default branches, not every proposed commit. It is neither a full SBOM nor a Gradle/Python dependency audit. Do not treat a passing inventory check as legal clearance.

See [contribution rights](CONTRIBUTION_RIGHTS.md) and [brand use](BRAND_USE.md). Questions: [info@rtiqa.com](mailto:info@rtiqa.com).

References: [GitHub licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository), [GitHub terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service), [Open Source Definition](https://opensource.org/osd), [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0).

---

## العربية

تُحدّد تراخيص مشاريع رتقاء العامة بحسب كل مستودع والعمل والإصدار المعني. هذه الإرشادات ليست ترخيصًا جديدًا ولا تلغي الحقوق السابقة.

الترخيص الموجود في مستودع rtiqa هو MIT، وفي rtiqa-global هو Apache 2.0. ولم نجد ملف ترخيص قياسيًا في جذر rtiqaa-platform أو مستودع التعريف بالمؤسسة. إتاحة المستودع للجمهور لا تعني وحدها أنه مفتوح المصدر، وتظل شروط GitHub وحقوق الأطراف الثالثة والتراخيص السابقة نافذة.

تُدرس التراخيص المستقبلية للأعمال المستقلة بعد مراجعة حقوق المساهمين والتبعيات ونطاق التوزيع. ويمكن دراسة Apache 2.0 للأدوات العامة وAGPL v3 للأعمال المستقلة التي يُراد إبقاؤها مفتوحة وفق شروط الترخيص. ولا تُغيّر هذه الوثيقة أي ترخيص قائم.

يرصد الفحص الآلي تغيّر ملفات التراخيص الجذرية وتصريحات تراخيص npm الجديدة أو الناقصة في المنصة العامة. ولا يمثل الفحص شهادة امتثال قانونية أو جردًا كاملًا لتبعيات Gradle وPython.
