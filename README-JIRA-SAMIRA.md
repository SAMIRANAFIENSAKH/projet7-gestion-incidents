# Jira SC7 — remplir le backlog (Samira, seule)

## Lien de ton projet

https://samira44nafi.atlassian.net/jira/software/projects/SC7/boards/70/backlog

## Ce que fait le script `jira_sc7_setup.py`

1. Crée les **17 user stories** (US01 → US17) avec descriptions et critères d’acceptation.
2. Assigne **US05–US08** à ton compte Samira.
3. Crée **6 tâches solo** pour avancer sans l’équipe (maquettes Figma + modèles de CR).
4. Crée **3 sprints** s’ils n’existent pas et range les tickets dedans.

Le script est **idempotent** : si `US05` existe déjà, il ne la recrée pas.

## Étapes (débutante)

### 1. Token API (une seule fois)

1. Ouvre https://id.atlassian.com/manage-profile/security/api-tokens  
2. **Create API token** → copie-le (tu ne le reverras pas).

**Ne partage jamais ce token** (pas dans le chat, pas sur GitHub).

### 2. Une commande (sans Python)

PowerShell :

```powershell
cd "c:\Users\poste\Desktop\Epitome-Academy\Projet7-GestionIncidents"
.\LANCER-JIRA-SC7.ps1
```

Ou directement :

```powershell
cd "c:\Users\poste\Desktop\Epitome-Academy\Projet7-GestionIncidents"
$env:JIRA_EMAIL = "samira44nafi@gmail.com"
$env:JIRA_API_TOKEN = "TON_NOUVEAU_TOKEN"
.\jira_sc7_setup.ps1
```

Le script `LANCER-JIRA-SC7.ps1` demande le token, fait un **dry-run**, puis te demande `o` pour créer les vrais tickets.

*(Optionnel : `python jira_sc7_setup.py` si Python est installé plus tard.)*

## Après l’exécution

Dans Jira :

1. **Backlog** → vérifie US01–US17.  
2. Ouvre **SC7 Sprint 1** → tu dois voir tes **6 tâches [Samira solo]**.  
3. Passe une tâche en **En cours** et travaille (Figma).  
4. Quand une maquette est prête → commentaire Jira avec le **lien Figma** → **Terminé**.

## Si erreur 401

Token ou email incorrect. Recrée un token et réessaie.

## Si erreur 403

Ton compte doit être **admin** ou **créateur** du projet SC7.