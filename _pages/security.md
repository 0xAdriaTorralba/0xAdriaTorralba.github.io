---
layout: page
permalink: /security/
title: security
description: "I audit blockchain systems, primarily Zero-Knowledge proving infrastructure (zkVMs, circuits, recursion layers) and DeFi protocols."
nav: true
nav_order: 2 # directly after about
---

{% assign published_audits = site.audits | where: "published", true | sort: "date" | reverse %}
{% assign contest_audits = published_audits | where: "contest", true %}
{% assign firm_audits = published_audits | where_exp: "a", "a.contest != true" %}
{% assign security_posts = site.posts | where_exp: "p", "p.tags contains 'security-research'" | sort: "date" | reverse %}
{% assign security_projects = site.projects | where_exp: "p", "p.tags contains 'security'" %}

<style>
  /* Hover / focus tooltips for section titles. */
  .tip { position: relative; display: inline-block; margin-left: 0.4rem; vertical-align: middle;
         font-size: 0.7em; color: var(--global-text-color-light); cursor: help; outline: none; }
  .tip:hover, .tip:focus-within, .tip:focus { color: var(--global-theme-color); }
  .tip__panel {
    position: absolute; top: calc(100% + 0.4rem); left: 0;
    width: max(260px, min(420px, 60vw));
    background: var(--global-card-bg-color);
    color: var(--global-text-color);
    border: 1px solid var(--global-divider-color);
    border-radius: 6px;
    padding: 0.75rem 1rem;
    font-size: 0.92rem; font-weight: 400; line-height: 1.45;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
    opacity: 0; visibility: hidden; pointer-events: none;
    transition: opacity 0.15s ease, visibility 0.15s ease;
    z-index: 20;
    text-align: left;
    letter-spacing: normal;
  }
  .tip:hover .tip__panel, .tip:focus-within .tip__panel, .tip:focus .tip__panel {
    opacity: 1; visibility: visible; pointer-events: auto;
  }
  /* Flip the panel to right-anchored for tips that sit near the viewport's right edge. */
  .tip--right .tip__panel { left: auto; right: 0; }
  /* Up to 991px wide, the panel starts at the heading, not at the icon. Next to the icon it
     passed the right edge, and a hidden panel still makes the page wider. */
  @media (max-width: 991.98px) {
    .tip { position: static; }
    .post h2[id], .ctf-tracker__header { position: relative; }
    .tip__panel, .tip--right .tip__panel { left: 0; right: 0; width: auto; max-width: 420px; }
  }

  /* Even vertical rhythm between top-level H2 sections on /security/.
     First H2 hugs the page lede; every H2 after it gets a consistent gap
     and a thin divider line so sections remain visually distinct even
     when their content length varies. */
  .post h2[id] {
    margin-top: 3.5rem;
    margin-bottom: 1rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--global-divider-color);
  }
  .post h2[id]:first-of-type {
    margin-top: 1.75rem;
    padding-top: 0;
    border-top: 0;
  }
</style>

<p>
  This page collects the security-relevant work I do: the professional audits I've contributed to,
  the certifications and coursework I've completed to keep my toolkit sharp, the CTFs I compete
  in, the ERC standards work I propose upstream, and my post-quantum signature research. Hover the&nbsp;<i class="fa-solid fa-circle-info" aria-hidden="true" style="color: var(--global-text-color-light);"></i>&nbsp;next to a section title for what it means.
</p>

<h2 id="audits">
  security audits
  <span class="tip" tabindex="0" role="button" aria-label="In a security audit, a client hires an independent firm to review their code for vulnerabilities before (or soon after) it ships. Findings are documented with severity ratings, prioritised, and published as a report. Each entry below links to the public report.">
    <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
    <span class="tip__panel" role="tooltip">
      In a security audit, a client hires an independent firm to review their code for
      vulnerabilities before (or soon after) it ships. Findings are documented with severity
      ratings, prioritised, and published as a report. Each entry below links to the public report.
    </span>
  </span>
</h2>

{% if firm_audits.size > 0 %}

  <div class="row row-cols-1 row-cols-md-2">
    {% for audit in firm_audits %}
      {% include audits_horizontal.liquid %}
    {% endfor %}
  </div>
{% else %}
  <p class="text-muted"><em>Public audit entries will appear here as they are published.</em></p>
{% endif %}

{%- comment -%}
HIDDEN WHILE EMPTY — restore when there is real content.

Audit contest findings: activates as soon as any \_audits/\*.md entry has
contest: true
published: true
(e.g. Code4rena / Sherlock / Cantina / Immunefi). Until then the H2 and
"coming soon" placeholder add noise, so they're commented out.

  <h2 id="contests">audit contest findings</h2>
  {% if contest_audits.size > 0 %}
    <div class="row row-cols-1 row-cols-md-2">
      {% for audit in contest_audits %}
        {% include audits_horizontal.liquid %}
      {% endfor %}
    </div>
  {% else %}
    <p class="text-muted"><em>Code4rena / Sherlock / Cantina contest entries will appear here.</em></p>
  {% endif %}

Writeups & research posts: activates as soon as any \_posts/\*.md is tagged
`security-research` (and is not in \_drafts/). The 5 shells under \_drafts/
are the first candidates — move them to \_posts/ after review. Until then
this section is hidden.

  <h2 id="writeups">writeups &amp; research posts</h2>
  {% if security_posts.size > 0 %}
    <ul class="post-list">
      {% for post in security_posts limit: 20 %}
        <li>
          <h3>
            <a class="post-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
          </h3>
          <p class="post-meta">
            {{ post.date | date: "%b %e, %Y" }}
            {% if post.tags.size > 0 %}·
              {% for t in post.tags %}{% unless t == "security-research" %}<span class="badge badge-secondary">{{ t }}</span> {% endunless %}{% endfor %}
            {% endif %}
          </p>
          {% if post.description %}<p>{{ post.description }}</p>{% endif %}
        </li>
      {% endfor %}
    </ul>
  {% else %}
    <p class="text-muted"><em>Writeups tagged <code>security-research</code> will appear here.</em></p>
  {% endif %}
{%- endcomment -%}

<h2 id="certifications">
  certifications &amp; coursework
  <span class="tip" tabindex="0" role="button" aria-label="Public certificates of completion for security- and smart-contract-focused courses I've taken. Each badge links to the course page; the Verify link goes to my public Cyfrin Profile so the completion can be confirmed by anyone.">
    <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
    <span class="tip__panel" role="tooltip">
      Public certificates of completion for security- and smart-contract-focused courses I've taken.
      Each badge links to the course page; the <em>Verify</em> link goes to my public Cyfrin Profile
      so the completion can be confirmed by anyone.
    </span>
  </span>
</h2>

{% include certifications.liquid %}

<h2 id="progress">
  CTFs
  <span class="tip" tabindex="0" role="button" aria-label="CTFs (Capture The Flag) are competitive security challenge events — teams attack deliberately vulnerable code under a time limit, scoring points per flag captured.">
    <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
    <span class="tip__panel" role="tooltip">
      <strong>CTFs</strong> (Capture The Flag) are competitive security challenge events — teams
      attack deliberately vulnerable code under a time limit, scoring points per flag captured.
    </span>
  </span>
</h2>

{% include ctf_progress.liquid %}

<h2 id="standards">
  standards work
  <span class="tip" tabindex="0" role="button" aria-label="Implementations of Ethereum ERC standards that I propose upstream to open-source smart-contract libraries, together with the security analysis behind their design. Each entry links to the public pull request and states its review status.">
    <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
    <span class="tip__panel" role="tooltip">
      Implementations of Ethereum <strong>ERC standards</strong> that I propose upstream to open-source
      smart-contract libraries, together with the security analysis behind their design. Each entry
      links to the public pull request and states its review status.
    </span>
  </span>
</h2>

- [**ERC-7535 Native Asset Vault for OpenZeppelin Contracts**](https://github.com/OpenZeppelin/openzeppelin-contracts/pull/6624) — PR #6624, merged on 21 Oct 2026 (milestone 5.8). It implements [ERC-7535](https://eips.ethereum.org/EIPS/eip-7535), the native-ETH variant of the ERC-4626 tokenized vault, as a thin extension of OpenZeppelin's `ERC4626`. To make that possible, `deposit` and `mint` became `payable` in `ERC4626` behind an `_enablePayableDeposit` hook that is off by default, so ERC-20 vaults keep rejecting native value, and `totalAssets` prices shares against the pre-deposit balance. The design notes cover the `msg.value` policy, refunding excess value only after shares are minted (an earlier refund would let a reentrant caller redeem existing shares at an inflated price), and the `_decimalsOffset` overflow bound. The tests include reentrant receivers that observe the share price during the `mint` refund and the `redeem` payout.

<h2 id="post-quantum">
  post-quantum signatures
  <span class="tip" tabindex="0" role="button" aria-label="Research code that checks whether post-quantum signature schemes can replace ECDSA in smart-contract accounts. Shor's algorithm could forge today's elliptic-curve signatures on a large quantum computer; account abstraction lets an account swap its signature check without a protocol change. Each entry links to the public pull request.">
    <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
    <span class="tip__panel" role="tooltip">
      Research code that checks whether <strong>post-quantum signature schemes</strong> can replace
      ECDSA in smart-contract accounts. Shor's algorithm could forge today's elliptic-curve signatures
      on a large quantum computer; account abstraction lets an account swap its signature check
      without a protocol change. Each entry links to the public pull request.
    </span>
  </span>
</h2>

- [**Falcon-512 verifier for Starknet accounts**](https://github.com/OpenZeppelin/cairo-pq-verifiers/pull/2) — PR #2 to [OpenZeppelin/cairo-pq-verifiers](https://github.com/OpenZeppelin/cairo-pq-verifiers), merged on 3 Jul 2026. The repository compares candidate post-quantum verifiers for a Starknet account by their verification cost; it is experimental and unaudited. The PR replaces the Falcon-512 (FN-DSA) stub with a working Cairo verifier in two variants. Storing the public key in the NTT domain removes one transform, so each variant needs exactly two 512-point NTTs and stays within Starknet's validation limits (about 76 M L2 gas and 668 k steps, against caps of 100 M and 1 M). The direct variant needs half the signature calldata of the hint variant and no signer-supplied hint. The message is hashed to a point on-chain with BLAKE2s, so `verify` binds the signature to the message hash; an off-chain point carried in the signature would admit forgeries for arbitrary messages. This hash construction is non-standard and is labelled as such, because it breaks FIPS 206 interoperability. A genuine signature fixture is checked independently in Python, and tests reject tampered signatures, hints, salts, keys and messages.

{%- comment -%}
The security-tagged projects grid (Sand Walker, etc.) used to live
here under a "tools & contributions" H2. Hidden behind an if-false
wrapper below. To restore, flip the wrapping condition to "if true"
(or delete the wrapping if/endif tags entirely). Data untouched —
tag a project with `security` and it surfaces instantly.
{%- endcomment -%}
{%- if false -%}

<h2 id="tools">tools &amp; contributions</h2>

{% if security_projects.size > 0 %}

  <div class="row row-cols-1 row-cols-md-2">
    {% for project in security_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
  </div>
{% else %}
  <p class="text-muted"><em>Security-related projects and tooling will surface here (tag a project with <code>security</code> to include it).</em></p>
{% endif %}
{%- endif -%}
