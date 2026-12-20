# Repartition Projet 7 (Plan_Projet_7_Gestion_Incidents.pdf)

## Qui **redige** quelle user story (p. 7 du plan)

| Auteur | Stories |
|--------|---------|
| **Yousra** | US01, US02, US03, US04 |
| **Samira** | US05, US06, US07, US08 |
| **Benkhlifa** | US09, US10, US11, US12 |
| **Ilham** | US13, US14, US15, US16 |
| **Yousra + equipe** | US17 |

Ce ne sont **pas** les memes choses que « qui code quoi » au sprint 1 :

- **US01–US03** : texte ecrit par **Yousra**, ecrans souvent realises par **Samira** (formulaire, liste, detail) + **Benkhlifa** (donnees).
- Tes tickets **[Samira solo]** = maquettes / taches Scrum, **pas** les stories US01–US04.

## Sprints (plan J1–J6)

| Sprint | Stories principales |
|--------|---------------------|
| **1** | US01, US02, US03, US14 (+ socle Benkhlifa, maquettes Samira) |
| **2** | US05–US07, US09–US11, US17, SLA |
| **3** | US04, US08, US12–US16, stabilisation |

Fichier machine : `sc7_repartition.csv`

## Corriger Jira

```powershell
cd "c:\Users\poste\Desktop\Epitome-Academy\Projet7-GestionIncidents"
$env:JIRA_EMAIL = "samira44nafi@gmail.com"
$env:JIRA_API_TOKEN = "ton_token"
# optionnel quand Benkhlifa / Ilham sont sur Jira :
# $env:JIRA_EMAIL_BENKHLIFA = "..."
# $env:JIRA_EMAIL_ILHAM = "..."
.\jira_sc7_apply_repartition.ps1
```

Effet :

- **US01–US04, US17** assignes a **Yousra** (email connu).
- **US05–US08** + taches solo **Samira**.
- **US09–US16** : non assignes tant que les emails ne sont pas dans le CSV (pas toi comme auteur).