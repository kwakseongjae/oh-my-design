# PR 186, for the card after the repair

From the agent that built the branch (12/30 13:13), to be checked again after the repair:

- 104 without values cannot pass: the generator and catalog-integrity want a verified date and a primary_color, and with its real date (2026-07-14) a Proof block of five raw samples. The version without values is in the history up to f87be9a5b; its generator still asks for a date. Pictures of it, both landing pages included: ~/.omd-workers/reports/2026-12-28-platform/v12/option-104-no-values-*.
- Side effect: eight English briefs (cafe24 and iicombined) lose one or two do/don't lines to the 1,000 character limit.
- The history holds the loosened gate and its reversal: squash when merging.
