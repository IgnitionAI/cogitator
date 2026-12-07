<div align="center">

<img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/skitarii-banner.jpg" alt="Cogitator — Extension pi Adeptus Mechanicus" width="100%" />

# ⚙ Cogitator — Manuel de l'Extension `pi`

**Comment `@ignitionai/cogitator` s'intègre dans le cœur de `pi` : commande `/cogitator`, outils natifs, pont MCP dynamique, sous-agents, compétences et mise à jour 1-clic.**

[← Retour au README](../README.md) · [Guide Français](guide-fr.md) · [Déploiement VPS](vps.md) · [Changelog](../CHANGELOG.md)

</div>

---

> **`// DOGME DE L'EXTENSION`** — Cogitator n'est pas un fork de `pi` ni un cloud tiers : c'est un **package `pi` standard** (`dist/extensions/index.js`) qui ne démarre **rien** au chargement (*invariant I4*). Le sanctuaire web s'éveille uniquement quand tu invoques `/cogitator` — et reste vivant en arrière-plan même après fermeture de `pi`.

---

## 1. Rite d'Installation & Mise à Jour dans `pi`

Prérequis : **Node.js ≥ 22.19.0** et [`pi`](https://pi.dev).

```sh
# 1. Installer le package depuis npm
pi install npm:@ignitionai/cogitator

# 2. Lancer pi (ou /reload si pi était déjà ouvert)
pi
```

Dans ta session `pi`, invoque simplement :

```text
/cogitator
```

### Ce que fait `/cogitator` sous le capot
1. **Sonde `/api/health`** sur `http://127.0.0.1:5320` (ou `COGITATOR_URL`).
2. **Vérifie la compatibilité de version** : si tu viens d'exécuter `pi update --extensions` et qu'une ancienne instance Cogitator tourne encore en mémoire, `/cogitator` vérifie son `pidfile` (`0600`) et son identité `/api/health` avant d'envoyer un `SIGTERM` propre et de relancer la nouvelle version. Il ne tue **jamais** un service tiers inconnu.
3. **Démarre le serveur en daemon détaché** (`dist/src/cli.js`) si aucun serveur ne répond.
4. **Ouvre ton navigateur** automatiquement sur le contrôleur local (ou l'origine HTTPS configurée dans `auth/config.json`).

### Mettre à jour l'extension `pi`

```sh
pi update --extensions
```

Puis dans `pi` : `/reload` suivi de `/cogitator`. Tu peux aussi déclencher la mise à jour en **1 clic** depuis l'écran **Paramètres › Mises à jour** de Cogitator.

---

## 2. La Manipule Skitarii — Génome Automatique de tes Agents `pi`

Chaque preset d'agent créé dans Cogitator est un véritable profil `pi` (fournisseur, modèle, niveau de raisonnement, instructions système, compétences `SKILL.md`, serveurs MCP et sous-agents). Son **buste collector Skitarii** en scène 3D interactive est attribué automatiquement et de façon déterministe (`web/src/avatar/genome.ts`) selon son nom, sa description et ses compétences :

<table>
  <thead>
    <tr>
      <th align="center">Buste</th>
      <th align="left">Archétype &amp; Unité Mechanicus</th>
      <th align="left">Mots-clés déclencheurs</th>
      <th align="left">Spécialité dans `pi`</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/intendant.webp" width="84" alt="Intendant — Skitarii Marshal" /></td>
      <td><strong>Intendant</strong><br /><sub>Skitarii Marshal · Aura cyan</sub></td>
      <td><code>majordome</code>, <code>butler</code>, <code>assistant</code>, <code>intendant</code></td>
      <td>Pilote Cogitator via le serveur MCP intégré (création d'agents, projets, fils, tâches cron).</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/artificier.webp" width="84" alt="Artificier — Tech-Priest Enginseer" /></td>
      <td><strong>Artificier</strong><br /><sub>Tech-Priest Enginseer · Aura ambre forge</sub></td>
      <td><code>dev</code>, <code>code</code>, <code>ingénieur</code>, <code>engineer</code>, <code>gameplay</code></td>
      <td>Développement, refactoring, débogage et maintenance des dépôts de code.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/sentinelle.webp" width="84" alt="Sentinelle — Skitarii Vanguard Alpha" /></td>
      <td><strong>Sentinelle</strong><br /><sub>Skitarii Vanguard Alpha · Aura rouge</sub></td>
      <td><code>qa</code>, <code>test</code>, <code>recette</code>, <code>sécu</code>, <code>security</code>, <code>audit</code></td>
      <td>Tests E2E, audits de sécurité et recette automatisée (prioritaire sur les autres règles).</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/oracle.webp" width="84" alt="Oracle — Tech-Priest Dominus" /></td>
      <td><strong>Oracle</strong><br /><sub>Tech-Priest Dominus · Aura émeraude</sub></td>
      <td><code>3d</code>, <code>three</code>, <code>design</code>, <code>ui</code>, <code>ux</code>, <code>artist</code></td>
      <td>Direction artistique, maquettes interactives et publication de <em>Design Canvases</em> multi-planches.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/archiviste.webp" width="84" alt="Archiviste — Skitarii Ranger Marksman" /></td>
      <td><strong>Archiviste</strong><br /><sub>Skitarii Ranger Marksman · Aura cyan</sub></td>
      <td><code>review</code>, <code>relect</code>, <code>recherche</code>, <code>doc</code>, <code>analy</code>, <code>expert</code></td>
      <td>Revues de code, veille technique, rapports Markdown et documentation.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/logisticien.webp" width="84" alt="Logisticien — Skitarii Data-Tether" /></td>
      <td><strong>Logisticien</strong><br /><sub>Skitarii Data-Tether · Aura cyan glacier</sub></td>
      <td><code>chef</code>, <code>projet</code>, <code>manager</code>, <code>architecte</code>, <code>ops</code>, <code>planif</code></td>
      <td>Planification sur GitHub Issues, triage et orchestration de groupes d'agents.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/novice.webp" width="84" alt="Novice — Skitarii Ranger Initiate" /></td>
      <td><strong>Novice</strong><br /><sub>Skitarii Ranger Initiate · Aura bleu glacier</sub></td>
      <td><em>Archétype par défaut</em></td>
      <td>Agent polyvalent prêt à recevoir n'importe quel modèle, skill ou serveur MCP.</td>
    </tr>
  </tbody>
</table>

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/bots.jpg" alt="Galerie des 7 unités Skitarii dans Cogitator" width="100%" />
</p>

---

## 3. Outils Natifs Enregistrés dans `pi`

Lorsque Cogitator lance une conversation `pi` RPC, son extension [`extensions/index.ts`](../extensions/index.ts) expose **3 outils natifs** et le pont MCP aux agents :

### 1) `cogitator_artifact` — Livrables & Design Canvases
Permet à un agent `pi` de publier des livrables versionnés directement dans le fil et dans la galerie **Artifacts** (en bac à sable CSP strict) :
- **Formats supportés** : pages HTML autonomes, rapports Markdown, images (SVG/PNG/JPG/GIF/WebP), tableaux CSV, JSON, texte, PDF (jusqu'à 10 Mo).
- **Mode Design Canvas (`boards[]`)** : de 1 à 24 planches HTML regroupées par option (ex. `"Option A"`, `"Option B"`), navigables sur un canevas zoomable 2D (pincement tactile sur PWA mobile, mode Focus plein écran, historique de versions).

### 2) `cogitator_browser` — Navigateur Partagé & Coffre Chiffré
Donne à l'agent l'accès au profil Playwright qui lui est assigné :
- Actions : `tabs`, `open`, `navigate`, `read`, `screenshot`, `click`, `fill`, `press`, `scroll`, `back`, `forward`, `reload`, `close`.
- **Connexions zéro-exposition (`secrets` / `login`)** : l'agent ne voit **jamais** aucun mot de passe. Il appelle `login` avec une référence chiffrée ; c'est le serveur qui tape les identifiants uniquement sur le site autorisé.
- **Reprise de contrôle humaine** : un tap sur *Prendre le contrôle* (desktop ou mobile) bloque instantanément tout accès agent.

### 3) `team_send` — Messagerie Durable Inter-Agents
Envoie un message durable d'une conversation Cogitator à une autre via la file d'attente `lane/queue_item` (avec clé d'idempotence et garde-fou anti-boucle).

### 4) Pont MCP Automatique (`COGITATOR_MCP`)
Au démarrage d'une session `pi`, les serveurs MCP configurés sur le preset (ou globalement dans **Paramètres**) voyagent de manière chiffrée/encodée via `COGITATOR_MCP` et sont enregistrés automatiquement par `pi.registerMcpServer(...)`. Le serveur MCP stdio embarqué permet notamment à **Majordome** d'administrer tout Cogitator.

---

## 4. Écosystème `pi` : Extensions, Sous-Agents & Skills

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/extensions.jpg" alt="Catalogue d'extensions pi dans Cogitator" width="100%" />
</p>

- **Catalogue d'extensions `pi`** : ouvre **Paramètres › Extensions** pour rechercher des packages sur `pi.dev`, installer, vérifier les mises à jour et recharger les conversations inactives sans interrompre les agents qui travaillent.
- **Sous-agents parallèles** : installe `@gotgenes/pi-subagents` depuis **Extensions**. Chaque agent enfant apparaît dans le panneau **Sous-agents** avec son transcript complet en direct et ses appels d'outils dépliables.
- **Skills (`SKILL.md`)** : importe tes procédures réutilisables, attache-les à un Skitarii ou appelle-les directement dans le chat avec `/skill:nom`.
- **Terminal `pi` intégré** : lance un shell protégé ou une session interactive `pi` directement depuis le navigateur (y compris en PWA mobile avec la barre `Ctrl / Esc / Tab / ^C / ↑↓←→`).

---

## 5. Architecture & Variables d'Environnement

```mermaid
flowchart LR
  UI["Navigateur / PWA Mobile"] -->|"REST + SSE"| Server["Contrôleur Node Cogitator"]
  Server -->|"pi RPC (JSON-RPC)"| Pi["Enfants pi + dist/extensions/index.js"]
  Pi -->|"cogitator_artifact / browser / team_send"| Server
  Pi -->|"pi.registerMcpServer (COGITATOR_MCP)"| MCP["Serveurs MCP (stdio & externes)"]
  Server <--> DB["SQLite (~/.cogitator) + Profil pi"]
```

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `COGITATOR_HOME` | Répertoire des données Cogitator (SQLite, artifacts, coffre chiffré, pidfile) | `~/.cogitator` |
| `COGITATOR_PI_AGENT_DIR` | Profil `pi` utilisé (identifiants fournisseurs, packages installés, journaux) | Profil `pi` par défaut |
| `COGITATOR_URL` | URL cible ouverte par `/cogitator` | `http://127.0.0.1:5320` |

> **Pour déployer sur un VPS Linux avec HTTPS, login propriétaire et mises à jour 1-clic `cogitator-updater`** : consulte [`docs/vps.md`](vps.md) et [`docs/updater.md`](updater.md).
