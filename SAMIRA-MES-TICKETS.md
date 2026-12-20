# Samira — uniquement tes tickets (Plan Projet 7)

## Tu rediges / tu possedes

| ID | Contenu | Sprint |
|----|---------|--------|
| **US05** | Consulter la file | 2 |
| **US06** | Affecter un ticket | 2 |
| **US07** | Definir la priorite | 2 |
| **US08** | Consulter les statistiques | 3 |

## Tes taches (travail solo)

| Tache | Sprint |
|-------|--------|
| Maquette formulaire employe | 1 |
| Maquette liste employe | 1 |
| Maquette detail employe | 1 |
| Modeles compte rendu | 1 |
| Maquette file responsable | 2 |
| Maquette liste technicien | 2 |

Fichier liste : `sc7_repartition_samira.csv`

## Ce qui n'est PAS toi

| Personne | Stories |
|----------|---------|
| Yousra | US01-US04, US17 |
| Benkhlifa | US09-US12 |
| Ilham | US13-US16 |

Les maquettes employe **aident** US01-US03 (Yousra) mais les **stories** restent les siennes.

## Script (toi seule)

```powershell
cd "c:\Users\poste\Desktop\Epitome-Academy\Projet7-GestionIncidents"
$env:JIRA_EMAIL = "samira44nafi@gmail.com"
$env:JIRA_API_TOKEN = "ton_token"
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\jira_sc7_samira_only.ps1
```

- Cree **seulement** tes US05-US08 et tes taches si absentes.
- Assigne **toi**.
- Range dans **tes** sprints.
- **Ne touche pas** aux autres tickets.

## Dans Jira (vue perso)

Filtre :

```text
project = SC7 AND assignee = currentUser()
```

Ou : **Filtres** → assignee = toi.

## Maquettes deja generees

```powershell
.\OUVRIR-MAQUETTES.ps1
```

## A ne plus lancer

- `jira_sc7_setup.ps1` → cree tout le backlog equipe
- `jira_sc7_apply_repartition.ps1` → modifie tout le monde