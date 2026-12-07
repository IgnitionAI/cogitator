export const screensMessages = {
  "skillsUpload.import": {"fr":"Importer les skills", "en":"Import skills"},
  "skillsUpload.githubHint": {"fr":"URL du dépôt GitHub ou propriétaire/dépôt.","en":"GitHub repository URL or owner/repository."},
  "skillsUpload.github": { "fr": "GitHub", "en": "GitHub" },
  "skillsUpload.computer": {"fr": "Dossier de cet ordinateur", "en": "Folder on this computer"},
  "skillsUpload.server": {"fr": "Dossier sur le serveur", "en": "Folder on the server"},
  "skillsUpload.choose": {"fr": "Choisir un dossier de skills", "en": "Choose a skills folder"},
  "skillsUpload.hint": {"fr": "Le dossier sera envoyé à Cogitator. SKILL.md, références et scripts sont conservés ; fichiers cachés et node_modules sont exclus. Les skills existants ne sont pas remplacés. 500 fichiers / 6 Mo maximum.", "en": "The folder will be uploaded to Cogitator. SKILL.md, references and scripts are retained; hidden files and node_modules are excluded. Existing skills are preserved. Maximum 500 files / 6 MB."},
  "skillsUpload.serverHint": {"fr": "Chemin absolu sur la machine qui héberge Cogitator, pas sur ton ordinateur si tu utilises un VPS.", "en": "Absolute path on the machine hosting Cogitator, not your laptop when using a VPS."},
  "skillsUpload.selected": {"fr": "{count} fichiers sélectionnés", "en": "{count} files selected"},
  "skillsUpload.limit": {"fr": "Maximum 500 fichiers et 6 Mo par import.", "en": "Maximum 500 files and 6 MB per import."},
  "skillsUpload.readFailed": {"fr": "Impossible de lire un fichier sélectionné.", "en": "Could not read a selected file."},
  "setup.title": {"fr": "Préparer l’initialisation du projet", "en": "Prepare project initialization"},
  "setup.checking": {"fr": "Vérification du MCP et inventaire des ressources…", "en": "Checking MCP and inventorying resources…"},
  "setup.ready": {"fr": "MCP joignable · {count} outils déclarés. La liste ci-dessous sera fournie au Majordome.", "en": "MCP reachable · {count} declared tools. The inventory below will be supplied to the Majordome."},
  "setup.blocked": {"fr": "L’intégration Cogitator est indisponible. Corrige le problème puis revérifie avant de lancer une analyse.", "en": "Cogitator integration is unavailable. Fix the problem and recheck before starting analysis."},
  "setup.agents": {"fr": "Agents existants à réutiliser", "en": "Existing agents to reuse"},
  "setup.skills": {"fr": "Skills disponibles à examiner", "en": "Available skills to inspect"},
  "setup.noSkills": {"fr": "Aucun skill trouvé dans les dossiers configurés. Importe tes skills depuis Agents avant de continuer si nécessaire.", "en": "No skills found in configured directories. Import your skills from Agents first if needed."},
  "setup.workflow": {"fr": "L’analyse commence par l’existant. Le Majordome proposera les agents et skills retenus, les éléments manquants, les fichiers à modifier et les validations. Les modifications attendront ton accord.", "en": "Analysis starts with existing resources. The Majordome will propose agents and skills, missing resources, files to change and validation steps. Changes wait for your approval."},
  "setup.recheck": {"fr": "Revérifier", "en": "Recheck"},
  "setup.start": {"fr": "Analyser avec ces ressources", "en": "Analyze with these resources"},
  "setup.starting": {"fr": "Démarrage…", "en": "Starting…"},

  "updates.title": {"fr": "Mises à jour", "en": "Updates"},
  "updates.failed": {"fr": "Impossible de vérifier npm. Réessaie ; ta version reste inchangée.", "en": "Could not check npm. Try again; your installation is unchanged."},
  "updates.versions": {"fr": "Version utilisée : {current} · Dernière version npm : {latest}", "en": "Running: {current} · Latest npm release: {latest}"},
  "updates.current": {"fr": "Tu utilises la dernière version publiée sur npm.", "en": "You are running the latest published npm release."},
  "updates.available": {"fr": "Une nouvelle version de Cogitator est disponible.", "en": "A new Cogitator release is available."},
  "updates.ahead": {"fr": "Cette installation est plus récente que la version npm. Aucune mise à jour npm à appliquer.", "en": "This installation is newer than npm. There is no npm update to apply."},
  "updates.unknown": {"fr": "Cette version de développement ne peut pas être comparée automatiquement.", "en": "This development version cannot be compared automatically."},
  "updates.cogitator": {"fr": "Cogitator", "en": "Cogitator"},
  "updates.apply": {"fr": "Mettre à jour vers {version} et redémarrer", "en": "Update to {version} and restart"},
  "updates.applyHint": {"fr": "Installe la nouvelle version avec pi, puis redémarre le serveur. La page se recharge toute seule.", "en": "Installs the new version with pi, then restarts the server. The page reloads by itself."},
  "updates.applyHintUpdater": {"fr": "Le service de mise à jour du serveur télécharge la version publiée, vérifie ses signatures, l’installe dans une nouvelle release puis redémarre Cogitator. Si elle ne démarre pas, il revient automatiquement à la version actuelle.", "en": "The server's update service downloads the published release, checks its signatures, installs it as a new release, then restarts Cogitator. If it does not start, it automatically returns to the current version."},
  "updates.step.requested": {"fr": "Demande envoyée au service de mise à jour…", "en": "Request sent to the update service…"},
  "updates.step.downloading": {"fr": "Téléchargement et vérification du paquet…", "en": "Downloading and verifying the package…"},
  "updates.step.installing": {"fr": "Installation de la nouvelle release…", "en": "Installing the new release…"},
  "updates.step.switching": {"fr": "Bascule vers la nouvelle release…", "en": "Switching to the new release…"},
  "updates.step.verifying": {"fr": "Vérification de la nouvelle version…", "en": "Checking the new version…"},
  "updates.step.rolling-back": {"fr": "La nouvelle version ne répond pas : retour à la version actuelle…", "en": "The new version is not responding: returning to the current version…"},
  "updates.busy": {"fr": "Des conversations travaillent encore. Le redémarrage interrompra leur tour en cours.", "en": "Conversations are still working. Restarting will interrupt their current turn."},
  "updates.wait": {"fr": "Attendre", "en": "Wait"},
  "updates.force": {"fr": "Mettre à jour quand même", "en": "Update anyway"},
  "updates.installing": {"fr": "Installation de Cogitator {version}…", "en": "Installing Cogitator {version}…"},
  "updates.restarting": {"fr": "Redémarrage du serveur…", "en": "Restarting the server…"},
  "updates.ready": {"fr": "Cogitator {version} est prêt. Rechargement…", "en": "Cogitator {version} is ready. Reloading…"},
  "updates.applyFailed": {"fr": "La mise à jour a échoué : {error}", "en": "The update failed: {error}"},
  "updates.noRestart": {"fr": "Le serveur ne répond pas après le redémarrage. Dans pi, lance /cogitator pour le relancer.", "en": "The server did not come back after restarting. In pi, run /cogitator to start it again."},
  "updates.reason.SOURCE_BUILD": {"fr": "Cette installation est une version compilée depuis les sources : elle se met à jour avec Git, pas depuis cette fenêtre.", "en": "This is a build from source: update it with Git, not from this dialog."},
  "updates.reason.NOT_PI_MANAGED": {"fr": "Cette installation n’est pas gérée par pi (par exemple une release sous /opt sur un VPS). Son code est protégé du compte serveur : mets-la à jour avec la procédure du guide VPS.", "en": "This installation is not managed by pi (for example an /opt release on a VPS). Its code is protected from the server account: update it with the VPS guide procedure."},
  "updates.reason.SERVICE_MANAGED": {"fr": "Le serveur tourne sous un service système (systemd) : mets-le à jour puis redémarre le service selon le guide VPS.", "en": "The server runs as a system service (systemd): update it, then restart the service as described in the VPS guide."},
  "updates.manualPi": {"fr": "Ou, dans un terminal sur ce serveur :", "en": "Or, in a terminal on this server:"},
  "updates.extensions": {"fr": "Extensions pi", "en": "pi extensions"},
  "updates.extensionsChecking": {"fr": "Recherche des mises à jour…", "en": "Checking for updates…"},
  "updates.extensionsCurrent": {"fr": "Toutes tes extensions sont à jour.", "en": "All your extensions are up to date."},
  "updates.updateAll": {"fr": "Tout mettre à jour ({count})", "en": "Update all ({count})"},
  "updates.updatingAll": {"fr": "Mise à jour des extensions…", "en": "Updating extensions…"},
  "updates.updatedAll": {"fr": "{count} extension(s) mise(s) à jour et rechargée(s). Les conversations actives reprendront la nouvelle version après leur tour.", "en": "{count} extension(s) updated and reloaded. Active conversations pick up the new version after their turn."},
  "updates.updateFailedFor": {"fr": "Échec pour {name} : {error}", "en": "Failed for {name}: {error}"},
  "updates.guide": {"fr": "Guide de mise à jour et retour arrière", "en": "Update and rollback guide"},

  "extensions.checkUpdates": {"fr": "Vérifier les mises à jour", "en": "Check for updates"},
  "extensions.checking": {"fr": "Vérification…", "en": "Checking…"},
  "extensions.reloadNow": {"fr": "Recharger les extensions", "en": "Reload extensions"},
  "extensions.reloaded": {"fr": "Extensions rechargées pour les conversations au repos.", "en": "Extensions reloaded for idle conversations."},
  "extensions.reloadHint": {"fr": "Recharger applique les extensions installées. Les agents en cours continuent ; recharge de nouveau une fois leur travail terminé.", "en": "Reload applies installed extensions. Busy agents keep working; reload again once their work finishes."},
  "extensions.update": {"fr": "Mettre à jour", "en": "Update"},
  "extensions.versionUnknown": {"fr": "Version non détectée", "en": "Version not detected"},
  "extensions.checkFailed": {"fr": "Vérification impossible. Réessaie.", "en": "Could not check. Try again."},
  "extensions.updateAvailable": {"fr": "Version {version} disponible", "en": "Version {version} available"},
  "extensions.upToDate": {"fr": "À jour", "en": "Up to date"},
  "news.title": {"fr": "Nouveautés", "en": "What’s new"},
  "news.pending": {"fr": "Disponible sur npm", "en": "Available on npm"},
  "news.intro": {"fr": "Expérience PWA mobile-first et nouveaux bustes Skitarii.", "en": "Mobile-first PWA experience and new Skitarii avatars."},
  "news.featured": {"fr": "Nouveau", "en": "New"},
  "news.updates": {"fr": "Avatars Skitarii & Opus Machina", "en": "Skitarii avatars & Opus Machina"},
  "news.updatesText": {"fr": "Chaque archétype d’agent arbore un buste Skitarii haute définition en scène 3D interactive avec halo Opus Machina rotatif et vignettes instantanées.", "en": "Every agent archetype features a high-craft Skitarii bust in an interactive 3D-parallax stage with a rotating Opus Machina halo and instant thumbnails."},
  "news.updatesCta": {"fr": "Voir les notes de version", "en": "Read the release notes"},
  "news.more": {"fr": "Aussi dans cette version", "en": "Also in this release"},
  "news.updateAll": {"fr": "Artifacts & canevas sur mobile", "en": "Artifacts & canvases on mobile"},
  "news.updateAllText": {"fr": "Vue cartes tactile, zoom par pincement et mode plein écran immersif pour lire et manipuler chaque planche sur téléphone.", "en": "Touch card list, pinch-to-zoom canvas, and immersive full-screen viewer to browse every board on mobile."},
  "news.safeRestart": {"fr": "Terminal pensé pour le tactile", "en": "Touch-ready terminal"},
  "news.safeRestartText": {"fr": "Tiroir de sessions mobile et barre de touches rapides (Esc, Tab, Ctrl+C, flèches) au-dessus du clavier virtuel.", "en": "Mobile session drawer and quick-key toolbar (Esc, Tab, Ctrl+C, arrows) right above the virtual keyboard."},
  "news.vps": {"fr": "Navigateur partagé & PWA installable", "en": "Shared browser & installable PWA"},
  "news.vpsText": {"fr": "Manifeste PWA complet, zones sûres iOS/Android et contrôles tactiles dédiés pour piloter le navigateur partagé.", "en": "Full PWA web manifest, safe-area layout, and touch-friendly controls for driving the shared browser."},
  "news.done": {"fr": "Compris", "en": "Got it"},
  "news.unseen": {"fr": "Nouvelles notes de version", "en": "New release notes"},
  "news.details": {"fr": "Voir toutes les notes de version", "en": "Read all release notes"},

  "github.connected": {"fr": "GitHub connecté · {login}", "en": "GitHub connected · {login}"},
  "github.privateHint": {"fr": "Dépôt privé ? Connecte ton compte GitHub.", "en": "Private repository? Connect your GitHub account."},
  "github.enterCode": {"fr": "Saisis ce code sur GitHub :", "en": "Enter this code on GitHub:"},
  "github.open": {"fr": "Ouvrir GitHub", "en": "Open GitHub"},
  "github.waiting": {"fr": "En attente de ton autorisation sur GitHub… La connexion sera détectée automatiquement.", "en": "Waiting for your authorization on GitHub… Connection will be detected automatically."},
  "github.starting": {"fr": "Connexion en cours…", "en": "Connecting…"},
  "github.connect": {"fr": "Connecter GitHub", "en": "Connect GitHub"},
  "github.unavailable": {"fr": "GitHub CLI doit être installé sur ce serveur.", "en": "GitHub CLI must be installed on this server."},
  "github.expired": {"fr": "Le code a expiré. Relance la connexion.", "en": "The code expired. Start connecting again."},
  "github.loginFailed": {"fr": "Connexion non terminée. Réessaie et vérifie l’autorisation sur GitHub.", "en": "Connection did not complete. Retry and check the authorization on GitHub."},

  "screens.gitPlaceholder": { fr: "https://github.com/owner/repo", en: "https://github.com/owner/repo" },
  "screens.gitSimpleHint": {"fr": "Colle le lien du dépôt. Le nom du projet est automatique.", "en": "Paste the repository link. The project name is automatic."},
  "screens.importOptions": {"fr": "Options", "en": "Options"},
  "screens.importProject": {"fr": "Importer", "en": "Import"},
  "screens.importStorageError": {"fr": "L’import n’est pas encore configuré sur ce serveur. Le dossier des projets doit être autorisé dans la configuration de Cogitator.", "en": "Import is not configured on this server yet. Allow the projects folder in the Cogitator configuration."},

  "extensions.source": { fr: "pi.dev/packages", en: "pi.dev/packages" },
  "extensions.prompts": { fr: "Prompts", en: "Prompts" },
  "extensions.title": {"fr": "Extensions", "en": "Extensions"},
  "extensions.subtitle": {"fr": "Ajoute des outils à tes agents depuis le catalogue pi.", "en": "Add tools to your agents from the pi catalog."},
  "extensions.notice": {"fr": "Les packages s’installent sur ce serveur et exécutent du code avec les droits de Cogitator. Choisis des auteurs de confiance.", "en": "Packages install on this server and run with Cogitator’s permissions. Choose authors you trust."},
  "extensions.working": {"fr": "Opération en cours…", "en": "Operation in progress…"},
  "extensions.done": {"fr": "Opération terminée.", "en": "Operation complete."},
  "extensions.deferred": {"fr": "{count} conversation(s) occupée(s) : recharger leurs extensions une fois terminées.", "en": "{count} busy conversation(s): reload their extensions when finished."},
  "extensions.reload": {"fr": "Recharger les conversations au repos", "en": "Reload idle conversations"},
  "extensions.installed": {"fr": "Installées sur ce serveur", "en": "Installed on this server"},
  "extensions.noneInstalled": {"fr": "Aucun package installé dans ce profil.", "en": "No packages installed in this profile."},
  "extensions.remove": {"fr": "Désinstaller", "en": "Uninstall"},
  "extensions.catalog": {"fr": "Catalogue pi", "en": "Pi catalog"},
  "extensions.search": {"fr": "Rechercher un package…", "en": "Search packages…"},
  "extensions.searchButton": {"fr": "Rechercher", "en": "Search"},
  "extensions.type": {"fr": "Type de package", "en": "Package type"},
  "extensions.all": {"fr": "Tous les packages", "en": "All packages"},
  "extensions.skills": {"fr": "Compétences", "en": "Skills"},
  "extensions.themes": {"fr": "Thèmes", "en": "Themes"},
  "extensions.empty": {"fr": "Aucun résultat. Essaie un autre nom ou tous les types.", "en": "No results. Try another name or all types."},
  "extensions.details": {"fr": "Détails", "en": "Details"},
  "extensions.installedLabel": {"fr": "Installée", "en": "Installed"},
  "extensions.install": {"fr": "Installer", "en": "Install"},
  "extensions.previous": {"fr": "Précédent", "en": "Previous"},
  "extensions.next": {"fr": "Suivant", "en": "Next"},

  "screens.bots": {
    "fr": "Bots",
    "en": "Bots"
  },
  "screens.botsSub": {
    "fr": "Un bot = un agent. Clique pour reprendre le dernier fil.",
    "en": "A bot is an agent. Click to resume the last thread."
  },
  "screens.noBots": {
    "fr": "Aucun bot",
    "en": "No bots"
  },
  "screens.botEmpty": {
    "fr": "Crée un agent dans Équipe, ou parle au Majordome une fois qu’il existe.",
    "en": "Create an agent under Team, or talk to Majordome once it exists."
  },
  "screens.talk": {
    "fr": "Parler",
    "en": "Talk"
  },
  "screens.groups": {
    "fr": "Groupes",
    "en": "Groups"
  },
  "screens.newGroup": {
    "fr": "Nouveau groupe",
    "en": "New group"
  },
  "screens.noGroups": {
    "fr": "Aucun groupe — réunis 2 à 6 bots dans un fil partagé.",
    "en": "No groups yet — gather 2 to 6 bots in one shared thread."
  },
  "screens.groupName": {
    "fr": "Nom du groupe",
    "en": "Group name"
  },
  "screens.groupNameExample": {
    "fr": "ex. Équipe produit",
    "en": "e.g. Product crew"
  },
  "screens.groupMembers": {
    "fr": "Membres (2 à 6)",
    "en": "Members (2 to 6)"
  },
  "screens.groupMembersHint": {
    "fr": "Chaque membre a sa session privée.",
    "en": "Each member gets a private session."
  },
  "screens.groupHost": {
    "fr": "Hôte",
    "en": "Host"
  },
  "screens.groupHostHint": {
    "fr": "Reçoit les messages sans @ ; le 1er membre par défaut.",
    "en": "Receives messages without @; defaults to the first member."
  },
  "screens.groupHostNone": {
    "fr": "— premier membre —",
    "en": "— first member —"
  },
  "screens.groupWorkspace": {
    "fr": "Workspace (optionnel)",
    "en": "Workspace (optional)"
  },
  "screens.noWorkspace": {
    "fr": "— aucun —",
    "en": "— none —"
  },
  "screens.createGroup": {
    "fr": "Créer le groupe",
    "en": "Create group"
  },
  "screens.groupSub": {
    "fr": "Groupe — fil partagé : écris pour l'hôte, @nom pour un membre.",
    "en": "Group — shared thread: write for the host, @name for a member."
  },
  "screens.groupYou": {
    "fr": "Vous",
    "en": "You"
  },
  "screens.groupPlaceholder": {
    "fr": "Message… sans @, l'hôte répond ; @nom vise un membre",
    "en": "Message… no @, the host answers; @name targets a member"
  },
  "screens.groupEmpty": {
    "fr": "Fil vide",
    "en": "Empty thread"
  },
  "screens.groupEmptyHint": {
    "fr": "Écris le premier message — le bot hôte du groupe répond ici.",
    "en": "Write the first message — the group's host bot answers here."
  },
  "screens.agents": {
    "fr": "Agents",
    "en": "Agents"
  },
  "screens.agentsSub": {
    "fr": "Un agent = fournisseur + modèle + raisonnement + compétences + MCP + instructions système + sous-agents.",
    "en": "An agent = provider + model + thinking + skills + MCP + scope prompt + subagents."
  },
  "screens.importSkills": {
    "fr": "Importer des compétences",
    "en": "Import skills"
  },
  "screens.newAgent": {
    "fr": "Nouvel agent",
    "en": "New agent"
  },
  "screens.retry": {
    "fr": "Réessayer",
    "en": "Retry"
  },
  "screens.loading": {
    "fr": "Chargement…",
    "en": "Loading…"
  },
  "screens.noAgents": {
    "fr": "Aucun agent",
    "en": "No agents"
  },
  "screens.agentEmpty": {
    "fr": "Crée un agent avec son modèle, ses outils et ses instructions pi.",
    "en": "Create an agent with its model, tools and pi instructions."
  },
  "screens.default": {
    "fr": "Par défaut",
    "en": "Default"
  },
  "screens.edit": {
    "fr": "Modifier",
    "en": "Edit"
  },
  "screens.setDefault": {
    "fr": "Définir par défaut",
    "en": "Set as default"
  },
  "screens.delete": {
    "fr": "Supprimer",
    "en": "Delete"
  },
  "screens.deleteGroupConfirm": {
    "fr": "Supprimer le groupe « {name} » et ses sessions membres ?",
    "en": "Delete group \"{name}\" and its member sessions?"
  },
  "screens.quickModel": {
    "fr": "Fournisseur et modèle : chaque changement est enregistré immédiatement.",
    "en": "Provider and model: each change is saved immediately."
  },
  "screens.provider": {
    "fr": "Fournisseur",
    "en": "Provider"
  },
  "screens.model": {
    "fr": "Modèle",
    "en": "Model"
  },
  "screens.readyParen": {
    "fr": "(prêt)",
    "en": "(ready)"
  },
  "screens.authParen": {
    "fr": "(authentification requise)",
    "en": "(authentication required)"
  },
  "screens.unknownParen": {
    "fr": "(état inconnu)",
    "en": "(unknown status)"
  },
  "screens.source": {
    "fr": "Source",
    "en": "Source"
  },
  "screens.sourceHint": {
    "fr": "Dépôt GitHub (IgnitionAI/skills), chemin local, ou commande CLI : npx aiblueprint-cli@latest skills update",
    "en": "GitHub repo (IgnitionAI/skills), local path, or CLI command: npx aiblueprint-cli@latest skills update"
  },
  "screens.overwrite": {
    "fr": "Écraser les compétences existantes du même nom",
    "en": "Overwrite existing skills with the same name"
  },
  "screens.importing": {
    "fr": "Import…",
    "en": "Importing…"
  },
  "screens.importDestination": {
    "fr": "Importer vers ~/.agents/skills",
    "en": "Import to ~/.agents/skills"
  },
  "screens.cancel": {
    "fr": "Annuler",
    "en": "Cancel"
  },
  "screens.pending": {
    "fr": "Opération en cours. Attends la fin avant de fermer.",
    "en": "Operation in progress. Wait until it finishes before closing."
  },
  "screens.operationFailed": {
    "fr": "Opération impossible. Réessaie.",
    "en": "Operation failed. Try again."
  },
  "screens.retryOptions": {
    "fr": "Réessayer le chargement des fournisseurs et compétences",
    "en": "Retry loading providers and skills"
  },
  "screens.loadingOptions": {
    "fr": "Chargement des fournisseurs et compétences…",
    "en": "Loading providers and skills…"
  },
  "screens.name": {
    "fr": "Nom",
    "en": "Name"
  },
  "screens.agentExample": {
    "fr": "RAG Expert",
    "en": "RAG Expert"
  },
  "screens.providerDefault": {
    "fr": "(défaut du fournisseur)",
    "en": "(provider default)"
  },
  "screens.defaultParen": {
    "fr": "(défaut)",
    "en": "(default)"
  },
  "screens.thinking": {
    "fr": "Niveau de raisonnement",
    "en": "Thinking level"
  },
  "screens.tools": {
    "fr": "Outils autorisés (vide = tous)",
    "en": "Allowed tools (empty = all)"
  },
  "screens.commaHint": {
    "fr": "Séparés par des virgules",
    "en": "Comma-separated"
  },
  "screens.description": {
    "fr": "Description",
    "en": "Description"
  },
  "screens.defaultWorkspace": {
    "fr": "Workspace par défaut",
    "en": "Default workspace"
  },
  "screens.defaultWorkspaceHint": {
    "fr": "Dossier de travail des prochaines conversations 1–1 avec ce bot.",
    "en": "Working folder for this bot's next 1–1 conversations."
  },
  "screens.noDefaultWorkspace": {
    "fr": "Aucun (dossier autonome)",
    "en": "None (standalone folder)"
  },
  "screens.scope": {
    "fr": "Instructions système et périmètre",
    "en": "Scope prompt (system prompt)"
  },
  "screens.scopeExample": {
    "fr": "Tu es l’agent… Ton périmètre : …",
    "en": "You are the agent… Your scope: …"
  },
  "screens.searchSkill": {
    "fr": "Rechercher une compétence",
    "en": "Search for a skill"
  },
  "screens.searchSkillPlaceholder": {
    "fr": "Rechercher une compétence…",
    "en": "Search for a skill…"
  },
  "screens.mcpNamePlaceholder": {
    "fr": "nom",
    "en": "name"
  },
  "screens.mcpCommandPlaceholder": {
    "fr": "command (ex: node) ou url",
    "en": "command (e.g. node) or URL"
  },
  "screens.remove": {
    "fr": "Retirer",
    "en": "Remove"
  },
  "screens.addMcp": {
    "fr": "+ Serveur MCP",
    "en": "+ MCP server"
  },
  "screens.slugPlaceholder": {
    "fr": "nom (slug)",
    "en": "name (slug)"
  },
  "screens.providerPlaceholder": {
    "fr": "fournisseur…",
    "en": "provider…"
  },
  "screens.modelPlaceholder": {
    "fr": "modèle",
    "en": "model"
  },
  "screens.descriptionPlaceholder": {
    "fr": "description",
    "en": "description"
  },
  "screens.thinkingPlaceholder": {
    "fr": "raisonnement…",
    "en": "thinking…"
  },
  "screens.subPromptPlaceholder": {
    "fr": "instructions système du sous-agent",
    "en": "subagent system prompt"
  },
  "screens.addSubagent": {
    "fr": "+ Sous-agent",
    "en": "+ Subagent"
  },
  "screens.validationHint": {
    "fr": "La validation serveur intervient après enregistrement et application des définitions.",
    "en": "Server validation happens after saving and applying definitions."
  },
  "screens.valid": {
    "fr": "✓ Valide",
    "en": "✓ Valid"
  },
  "screens.savingApplying": {
    "fr": "Enregistrement et application…",
    "en": "Saving and applying…"
  },
  "screens.saveApply": {
    "fr": "Enregistrer et appliquer",
    "en": "Save and apply"
  },
  "screens.savedValidating": {
    "fr": "Agent enregistré et définitions appliquées. Validation en cours…",
    "en": "Agent saved and definitions applied. Validating…"
  },
  "screens.savedInvalid": {
    "fr": "Agent enregistré et appliqué, mais invalide : corrige les erreurs puis sauvegarde à nouveau.",
    "en": "Agent saved and applied, but invalid: fix the errors and save again."
  },
  "screens.savedValid": {
    "fr": "Agent enregistré, appliqué et validé.",
    "en": "Agent saved, applied and validated."
  },
  "screens.agentUpdated": {
    "fr": "Agent mis à jour et appliqué",
    "en": "Agent updated and applied"
  },
  "screens.agentCreated": {
    "fr": "Agent créé et appliqué",
    "en": "Agent created and applied"
  },
  "screens.validationUnavailable": {
    "fr": "Agent enregistré et appliqué, mais validation indisponible. La sauvegarde n’a pas été annulée.",
    "en": "Agent saved and applied, but validation is unavailable. The save was not rolled back."
  },
  "screens.providerSaved": {
    "fr": "Accès à {name} enregistré. Choisis ses modèles dans Agents.",
    "en": "Access to {name} saved. Choose its models in Agents."
},
  "screens.providerAvailabilityHint": {
    "fr": "« Configuré » indique que les identifiants sont disponibles. Leur acceptation sera vérifiée au premier message envoyé.",
    "en": "“Configured” means credentials are available. The provider will verify them when you send your first message."
},
  "screens.providerConfigured": {
    "fr": "Configuré",
    "en": "Configured"
},
  "screens.providerCheckNeeded": {
    "fr": "À vérifier",
    "en": "Needs checking"
},
  "screens.providerReconnect": {
    "fr": "Modifier la connexion",
    "en": "Change connection"
},
  "screens.providerEnvironment": {
    "fr": "Configuration sur le serveur",
    "en": "Server configuration"
},
  "screens.providerModelCount": {
    "fr": "{count} modèles",
    "en": "{count} models"
},
  "screens.noProviderMatch": {
    "fr": "Aucun fournisseur trouvé",
    "en": "No providers found"
},
  "screens.providerSearchHint": {
    "fr": "Essaie un autre nom ou ajoute un fournisseur personnalisé.",
    "en": "Try another name or add a custom provider."
},
  "screens.providerUseKey": {
    "fr": "Utiliser une clé API",
    "en": "Use an API key"
},
  "screens.providerUseAccount": {
    "fr": "Connecter mon compte",
    "en": "Connect my account"
},
  "screens.providerReconnecting": {
    "fr": "Connexion interrompue. Reconnexion en cours ; tu peux annuler et recommencer.",
    "en": "Connection interrupted. Reconnecting; you can cancel and start again."
},
  "screens.providerBrowserHint": {
    "fr": "Ouvre la page ci-dessus et termine la connexion. Si une URL de retour est demandée, copie-la depuis l’autre onglet et colle-la ici.",
    "en": "Open the page above and complete sign-in. If a redirect URL is requested, copy it from the other tab and paste it here."
},
  "screens.providerKeyHint": {
    "fr": "La clé reste masquée et est enregistrée sur ton installation.",
    "en": "The key stays hidden and is saved on your installation."
},
  "screens.providerHelp": {
    "fr": "Instructions du fournisseur",
    "en": "Provider instructions"
},
  "screens.providerChange": {
    "fr": "Changer de fournisseur",
    "en": "Change provider"
},
  "screens.providerOllama": { "fr": "Ollama", "en": "Ollama" },
  "screens.providerTemplate": {
    "fr": "Type de fournisseur",
    "en": "Provider type"
},
  "screens.providerCompatible": {
    "fr": "API compatible OpenAI",
    "en": "OpenAI-compatible API"
},
  "screens.providerOther": {
    "fr": "Autre fournisseur",
    "en": "Other provider"
},
  "screens.providerServerUrl": {
    "fr": "Adresse accessible depuis le serveur Cogitator. « localhost » désigne ce serveur, pas ton navigateur.",
    "en": "Address reachable from the Cogitator server. “localhost” means that server, not your browser."
},
  "screens.providers": {
    "fr": "Fournisseurs",
    "en": "Providers"
  },
  "screens.providersSub": {
    "fr": "Connecte un compte ou ajoute une clé API pour utiliser ses modèles.",
    "en": "Connect an account or add an API key to use its models."
  },
  "screens.addProvider": {
    "fr": "Se connecter",
    "en": "Sign in"
  },
  "screens.signIn": {
    "fr": "Se connecter",
    "en": "Sign in"
  },
  "screens.loginTitle": {
    "fr": "Connexion fournisseur",
    "en": "Provider sign-in"
  },
  "screens.searchProviders": {
    "fr": "Rechercher un fournisseur",
    "en": "Search providers"
  },
  "screens.chooseMethod": {
    "fr": "Choisir une méthode",
    "en": "Choose a method"
  },
  "screens.customProvider": {
    "fr": "Fournisseur personnalisé (Ollama…)",
    "en": "Custom provider (Ollama…)"
  },
  "screens.openAuthUrl": {
    "fr": "Ouvrir la page d’autorisation",
    "en": "Open authorization page"
  },
  "screens.deviceCode": {
    "fr": "Code appareil : {code}",
    "en": "Device code: {code}"
  },
  "screens.loginDone": {
    "fr": "Connecté.",
    "en": "Signed in."
  },
  "screens.continueLogin": {
    "fr": "Continuer",
    "en": "Continue"
  },
  "screens.noProviders": {
    "fr": "Aucun fournisseur",
    "en": "No providers"
  },
  "screens.providersEmpty": {
    "fr": "Aucun fournisseur détecté dans la config pi.",
    "en": "No providers detected in the pi configuration."
  },
  "screens.authentication": {
    "fr": "Authentification",
    "en": "Authentication"
  },
  "screens.state": {
    "fr": "État",
    "en": "State"
  },
  "screens.models": {
    "fr": "Modèles",
    "en": "Models"
  },
  "screens.actions": {
    "fr": "Actions",
    "en": "Actions"
  },
  "screens.ready": {
    "fr": "Prêt",
    "en": "Ready"
  },
  "screens.configure": {
    "fr": "À configurer",
    "en": "Needs configuration"
  },
  "screens.unknown": {
    "fr": "État inconnu",
    "en": "Unknown status"
  },
  "screens.apiKey": {
    "fr": "Clé API",
    "en": "API key"
  },
  "screens.newProvider": {
    "fr": "Nouveau fournisseur personnalisé",
    "en": "New custom provider"
  },
  "screens.providerId": {
    "fr": "ID (minuscules, chiffres, -)",
    "en": "ID (lowercase letters, digits, -)"
  },
  "screens.baseUrl": {
    "fr": "URL de base",
    "en": "Base URL"
  },
  "screens.apiProtocol": {
    "fr": "Protocole API",
    "en": "API protocol"
  },
  "screens.optionalKey": {
    "fr": "Clé API (optionnelle)",
    "en": "API key (optional)"
  },
  "screens.optionalKeyHint": {
    "fr": "Sans clé, aucune authentification n’est créée. Une configuration existante ou une variable reconnue par pi peut être nécessaire.",
    "en": "Without a key, no authentication is created. Existing configuration or an environment variable recognized by pi may be required."
  },
  "screens.modelIds": {
    "fr": "Modèles (ids séparés par des virgules)",
    "en": "Models (comma-separated IDs)"
  },
  "screens.creating": {
    "fr": "Création…",
    "en": "Creating…"
  },
  "screens.createProvider": {
    "fr": "Créer le fournisseur",
    "en": "Create provider"
  },
  "screens.newKey": {
    "fr": "Nouvelle clé (stockée dans auth.json)",
    "en": "New key (stored in auth.json)"
  },
  "screens.oauthHint": {
    "fr": "Pour OAuth, utilise Se connecter : le flux suit /login (navigateur ou code appareil).",
    "en": "For OAuth, use Sign in: the flow follows /login (browser or device code)."
  },
  "screens.saving": {
    "fr": "Enregistrement…",
    "en": "Saving…"
  },
  "screens.save": {
    "fr": "Enregistrer",
    "en": "Save"
  },
  "screens.settings": {
    "fr": "Paramètres",
    "en": "Settings"
  },
  "screens.settingsSub": {
    "fr": "État du serveur et configuration globale.",
    "en": "Server status and global configuration."
  },
  "screens.loadingConfig": {
    "fr": "Chargement de la configuration…",
    "en": "Loading configuration…"
  },
  "screens.retryLoad": {
    "fr": "Réessayer le chargement",
    "en": "Retry loading"
  },
  "screens.adapterHint": {
    "fr": "remplace le support MCP intégré de pi. Vérifie la visibilité des serveurs dans une session.",
    "en": "replaces pi’s built-in MCP support. Check server visibility in a session."
  },
  "screens.version": {
    "fr": "Version Cogitator",
    "en": "Cogitator version"
  },
  "screens.piVersion": {
    "fr": "Version pi",
    "en": "pi version"
  },
  "screens.notFound": {
    "fr": "introuvable",
    "en": "not found"
  },
  "screens.activeSessions": {
    "fr": "Sessions actives",
    "en": "Active sessions"
  },
  "screens.database": {
    "fr": "Base SQLite",
    "en": "SQLite database"
  },
  "screens.panelAddress": {
    "fr": "Adresse du panneau",
    "en": "Panel address"
  },
  "screens.data": {
    "fr": "Données",
    "en": "Data"
  },
  "screens.globalMcp": {
    "fr": "Serveurs MCP globaux",
    "en": "Global MCP servers"
  },
  "screens.configOf": {
    "fr": "Configuration de",
    "en": "Configuration of"
  },
  "screens.configAvailable": {
    "fr": ", disponible pour toutes les sessions pi.",
    "en": ", available to all pi sessions."
  },
  "screens.jsonConfig": {
    "fr": "Configuration JSON (mcpServers)",
    "en": "JSON configuration (mcpServers)"
  },
  "screens.saveConfig": {
    "fr": "Enregistrer la configuration",
    "en": "Save configuration"
  },
  "screens.configSaved": {
    "fr": "Configuration enregistrée",
    "en": "Configuration saved"
  },
  "screens.invalidJson": {
    "fr": "JSON invalide. Vérifie les virgules, guillemets et accolades, puis réessaie.",
    "en": "Invalid JSON. Check commas, quotes and braces, then try again."
  },
  "screens.saveRejectedDetail": {
    "fr": "Enregistrement refusé : {error}",
    "en": "Save rejected: {error}"
  },
  "screens.saveFailed": {
    "fr": "Enregistrement impossible. Réessaie sans quitter la page.",
    "en": "Save failed. Try again without leaving the page."
  },
  "screens.cron": {
    "fr": "Cron",
    "en": "Cron"
  },
  "screens.cronSub": {
    "fr": "Envoie des instructions à un agent à heure fixe. Le serveur Cogitator doit rester démarré.",
    "en": "Run a prompt with an agent on a schedule. The Cogitator server must remain running."
  },
  "screens.newTask": {
    "fr": "Nouvelle tâche",
    "en": "New task"
  },
  "screens.noTasks": {
    "fr": "Aucune tâche",
    "en": "No tasks"
  },
  "screens.cronEmpty": {
    "fr": "Choisis un agent, un espace de travail et une fréquence. Le serveur doit rester démarré.",
    "en": "Choose an agent, workspace and schedule. The server must remain running."
  },
  "screens.scheduledTasks": {
    "fr": "Tâches planifiées",
    "en": "Scheduled tasks"
  },
  "screens.expression": {
    "fr": "Expression",
    "en": "Expression"
  },
  "screens.agent": {
    "fr": "Agent",
    "en": "Agent"
  },
  "screens.nextRun": {
    "fr": "Prochaine exécution",
    "en": "Next run"
  },
  "screens.lastRun": {
    "fr": "Dernière exécution",
    "en": "Last run"
  },
  "screens.enabled": {
    "fr": "Activée",
    "en": "Enabled"
  },
  "screens.never": {
    "fr": "jamais",
    "en": "never"
  },
  "screens.history": {
    "fr": "Historique",
    "en": "History"
  },
  "screens.loadingRuns": {
    "fr": "Chargement des exécutions…",
    "en": "Loading runs…"
  },
  "screens.noRuns": {
    "fr": "Aucune exécution pour le moment.",
    "en": "No runs yet."
  },
  "screens.runHistory": {
    "fr": "Historique des exécutions",
    "en": "Run history"
  },
  "screens.start": {
    "fr": "Début",
    "en": "Start"
  },
  "screens.end": {
    "fr": "Fin",
    "en": "End"
  },
  "screens.status": {
    "fr": "Statut",
    "en": "Status"
  },
  "screens.session": {
    "fr": "Session",
    "en": "Session"
  },
  "screens.error": {
    "fr": "Erreur",
    "en": "Error"
  },
  "screens.newCron": {
    "fr": "Nouvelle tâche cron",
    "en": "New cron task"
  },
  "screens.cronPrerequisites": {
    "fr": "Crée un agent et un espace de travail avant de planifier une tâche.",
    "en": "Create an agent and a workspace before scheduling a task."
  },
  "screens.cronExpression": {
    "fr": "Expression cron",
    "en": "Cron expression"
  },
  "screens.cronHint": {
    "fr": "5 champs : min heure jour mois jour de semaine, ex. 0 9 * * 1-5. Fuseau local du serveur (pas celui du navigateur).",
    "en": "5 fields: minute hour day month weekday, e.g. 0 9 * * 1-5. Server-local timezone (not the browser’s)."
  },
  "screens.executionPrompt": {
    "fr": "Instructions envoyées à l’exécution",
    "en": "Prompt sent on execution"
  },
  "screens.workspace": {
    "fr": "Espace de travail",
    "en": "Workspace"
  },
  "screens.output": {
    "fr": "Sortie",
    "en": "Output"
  },
  "screens.reuseSession": {
    "fr": "Réutiliser la session dédiée",
    "en": "Reuse the dedicated session"
  },
  "screens.newSession": {
    "fr": "Nouvelle session à chaque exécution",
    "en": "New session for each run"
  },
  "screens.ifRunning": {
    "fr": "Si une exécution est déjà active",
    "en": "If a run is already active"
  },
  "screens.skipRun": {
    "fr": "Ignorer cette exécution",
    "en": "Skip this run"
  },
  "screens.queueRun": {
    "fr": "Mettre en attente",
    "en": "Queue"
  },
  "screens.killRun": {
    "fr": "Arrêter l’exécution précédente",
    "en": "Stop the previous run"
  },
  "screens.catchup": {
    "fr": "Rattraper une exécution manquée au redémarrage",
    "en": "Catch up on a missed run after restart"
  },
  "screens.saveTask": {
    "fr": "Enregistrer la tâche",
    "en": "Save task"
  },
  "screens.workspaces": {
    "fr": "Espaces de travail",
    "en": "Workspaces"
  },
  "screens.workspacesSub": {
    "fr": "Un dossier = un espace de travail. Sessions, compétences et configuration du projet pi s’y rattachent.",
    "en": "A folder = a workspace. Sessions, skills and pi project configuration belong to it."
  },
  "screens.addWorkspace": {
    "fr": "Ajouter un espace de travail",
    "en": "Add workspace"
  },
  "screens.noWorkspaces": {
    "fr": "Aucun espace de travail",
    "en": "No workspaces"
  },
  "screens.addFolder": {
    "fr": "Ajouter un dossier",
    "en": "Add folder"
  },
  "screens.workspaceEmpty": {
    "fr": "Ajoute un dossier de projet pour y rattacher conversations et tableau.",
    "en": "Add a project folder to attach conversations and a board."
  },
  "screens.activityPrefix": {
    "fr": "activité :",
    "en": "activity:"
  },
  "screens.defaultAgent": {
    "fr": "Agent par défaut",
    "en": "Default agent"
  },
  "screens.none": {
    "fr": "— aucun —",
    "en": "— none —"
  },
  "screens.open": {
    "fr": "Ouvrir",
    "en": "Open"
  },
  "screens.activity": {
    "fr": "Activité",
    "en": "Activity"
  },
  "screens.feed": {
    "fr": "Flux",
    "en": "Feed"
  },
  "screens.readOnlyTree": {
    "fr": "Arborescence en lecture seule",
    "en": "Read-only file tree"
  },
  "screens.files": {
    "fr": "Fichiers",
    "en": "Files"
  },
  "screens.projectBoard": {
    "fr": "Tableau kanban du projet",
    "en": "Project kanban board"
  },
  "screens.board": {
    "fr": "Tableau",
    "en": "Board"
  },
  "screens.loadingActivity": {
    "fr": "Chargement de l’activité…",
    "en": "Loading activity…"
  },
  "screens.noChangedFiles": {
    "fr": "Aucun fichier modifié.",
    "en": "No changed files."
  },
  "screens.loadingFeed": {
    "fr": "Chargement du flux…",
    "en": "Loading feed…"
  },
  "screens.noActivity": {
    "fr": "Aucune activité enregistrée.",
    "en": "No activity recorded."
  },
  "screens.parentFolder": {
    "fr": "Dossier parent",
    "en": "Parent folder"
  },
  "screens.loadingFolders": {
    "fr": "Chargement des dossiers…",
    "en": "Loading folders…"
  },
  "screens.noSubfolders": {
    "fr": "Aucun sous-dossier. Tu peux ajouter le dossier actuel.",
    "en": "No subfolders. You can add the current folder."
  },
  "screens.browseHint": {
    "fr": "Sélectionne un dossier, puis ouvre-le pour parcourir ses sous-dossiers.",
    "en": "Select a folder, then open it to browse its subfolders."
  },
  "screens.optionalName": {
    "fr": "Nom du projet",
    "en": "Project name"
  },
  "screens.openFolder": {
    "fr": "Ouvrir le dossier sélectionné",
    "en": "Open selected folder"
  },
  "screens.adding": {
    "fr": "Ajout…",
    "en": "Adding…"
  },
  "screens.sourceLocal": {
    "fr": "Dossier sur le serveur",
    "en": "Folder on the server"
  },
  "screens.sourceGroupLabel": {
    "fr": "Source du projet",
    "en": "Project source"
  },
  "screens.sourceGithub": {
    "fr": "Dépôt GitHub",
    "en": "GitHub repository"
  },
  "screens.gitUrl": {
    "fr": "Lien du dépôt",
    "en": "Repository link"
  },
  "screens.gitHint": {
    "fr": "Les liens HTTPS, SSH et owner/repo sont acceptés. Pour un dépôt d’organisation, celle-ci doit autoriser ton accès GitHub.",
    "en": "HTTPS, SSH and owner/repo links are supported. Organization repositories require the organization to authorize your GitHub access."
  },
  "screens.cloning": {
    "fr": "Clonage…",
    "en": "Cloning…"
  },
  "screens.modelUpdated": {
    "fr": "{name} : modèle mis à jour",
    "en": "{name}: model updated"
  },
  "screens.deleteAgent": {
    "fr": "Supprimer l’agent \"{name}\" ? Ses définitions herdr noo-* seront retirées.",
    "en": "Delete agent \"{name}\"? Its herdr noo-* definitions will be removed."
  },
  "screens.agentProvider": {
    "fr": "Fournisseur de {name}",
    "en": "Provider for {name}"
  },
  "screens.agentModel": {
    "fr": "Modèle de {name}",
    "en": "Model for {name}"
  },
  "screens.importResult": {
    "fr": "Compétences importées : {imported} ; ignorées : {skipped}",
    "en": "Skills imported: {imported}; skipped: {skipped}"
  },
  "screens.mcpRequired": {
    "fr": "MCP {number} : nom et commande ou URL requis. Retire la ligne si elle est inutile.",
    "en": "MCP {number}: name and command or URL required. Remove the row if unused."
  },
  "screens.subRequired": {
    "fr": "Sous-agent {number} : nom, fournisseur et modèle requis. Retire la ligne si elle est inutile.",
    "en": "Subagent {number}: name, provider and model required. Remove the row if unused."
  },
  "screens.editNamed": {
    "fr": "Modifier : {name}",
    "en": "Edit: {name}"
  },
  "screens.mcpName": {
    "fr": "Nom MCP {number}",
    "en": "MCP name {number}"
  },
  "screens.mcpCommand": {
    "fr": "Commande ou URL MCP {number}",
    "en": "MCP command or URL {number}"
  },
  "screens.mcpArgs": {
    "fr": "Arguments MCP {number}",
    "en": "MCP arguments {number}"
  },
  "screens.subName": {
    "fr": "Nom du sous-agent {number}",
    "en": "Subagent name {number}"
  },
  "screens.subProvider": {
    "fr": "Fournisseur du sous-agent {number}",
    "en": "Subagent provider {number}"
  },
  "screens.subModel": {
    "fr": "Modèle du sous-agent {number}",
    "en": "Subagent model {number}"
  },
  "screens.subDescription": {
    "fr": "Description du sous-agent {number}",
    "en": "Subagent description {number}"
  },
  "screens.subThinking": {
    "fr": "Raisonnement du sous-agent {number}",
    "en": "Subagent thinking {number}"
  },
  "screens.subPrompt": {
    "fr": "Instructions du sous-agent {number}",
    "en": "Subagent prompt {number}"
  },
  "screens.agentCounts": {
    "fr": "Compétences : {skills} · MCP : {mcp} · Sous-agents : {subagents}",
    "en": "Skills: {skills} · MCP: {mcp} · Subagents: {subagents}"
  },
  "screens.selectedSkills": {
    "fr": "Compétences sélectionnées : {count}",
    "en": "Selected skills: {count}"
  },
  "screens.mcpCount": {
    "fr": "Serveurs MCP ({count})",
    "en": "MCP servers ({count})"
  },
  "screens.subCount": {
    "fr": "Sous-agents ({count}) — définitions générées à la sauvegarde",
    "en": "Subagents ({count}) — definitions generated on save"
  },
  "screens.unavailable": {
    "fr": "(indisponible)",
    "en": "(unavailable)"
  },
  "screens.skippedExisting": {
    "fr": "(existant, ignoré)",
    "en": "(existing, skipped)"
  },
  "screens.argsPlaceholder": {
    "fr": "args (séparés par | )",
    "en": "args (separated by | )"
  },
  "screens.deleteProvider": {
    "fr": "Supprimer le fournisseur personnalisé \"{name}\" ?",
    "en": "Delete custom provider \"{name}\"?"
  },
  "screens.keyFor": {
    "fr": "Clé API : {name}",
    "en": "API key: {name}"
  },
  "screens.custom": {
    "fr": "Personnalisé",
    "en": "Custom"
  },
  "screens.builtin": {
    "fr": "Intégré",
    "en": "Built-in"
  },
  "screens.api_key": {
    "fr": "Clé API",
    "en": "API key"
  },
  "screens.oauth": {
    "fr": "OAuth",
    "en": "OAuth"
  },
  "screens.timezone": {
    "fr": "Expressions cron : fuseau local du serveur. Dates affichées : fuseau du navigateur ({zone}).",
    "en": "Cron expressions: server-local timezone. Displayed dates: browser timezone ({zone})."
  },
  "screens.enableTask": {
    "fr": "Activer la tâche {name}",
    "en": "Enable task {name}"
  },
  "screens.runNow": {
    "fr": "Lancer {name} maintenant",
    "en": "Run {name} now"
  },
  "screens.runStarted": {
    "fr": "Exécution lancée : {name}",
    "en": "Run started: {name}"
  },
  "screens.deleteTask": {
    "fr": "Supprimer la tâche \"{name}\" (et son historique d’exécution) ?",
    "en": "Delete task \"{name}\" (and its run history)?"
  },
  "screens.runsFor": {
    "fr": "Exécutions : {name}",
    "en": "Runs: {name}"
  },
  "screens.deleteWorkspace": {
    "fr": "Supprimer l’espace de travail \"{name}\" ? Les conversations deviennent libres ; les sessions pi restent sur disque.",
    "en": "Delete workspace \"{name}\"? Conversations become unassigned; pi sessions remain on disk."
  },
  "screens.activityFor": {
    "fr": "Activité — {name}",
    "en": "Activity — {name}"
  },
  "screens.feedFor": {
    "fr": "Flux — {name}",
    "en": "Feed — {name}"
  },
  "screens.addNamed": {
    "fr": "Ajouter {name}",
    "en": "Add {name}"
  },
  "screens.conversations": {
    "fr": "Conversations : {count}",
    "en": "Conversations: {count}"
  },
  "screens.onFiles": {
    "fr": " · Fichiers : {count}",
    "en": " · Files: {count}"
  },
  "screens.scanned": {
    "fr": " Fichiers : {files} · conversations scannées : {conversations}",
    "en": " Files: {files} · scanned conversations: {conversations}"
  }
} as const;
