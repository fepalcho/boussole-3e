# language: fr
@BOUS-2
Fonctionnalité: Passer le questionnaire et découvrir 10 métiers
  En tant qu'élève de 3e
  Je veux répondre à un questionnaire sur mes goûts
  Afin de découvrir des métiers qui me correspondent et de comprendre pourquoi

  Scénario: Léa répond aux 40 questions et découvre son top 10
    Étant donné que je suis sur la page d'accueil
    Quand je réponds au questionnaire comme Léa
    Alors je vois 10 métiers classés du plus au moins pertinent
    Et le métier n°1 est "Auxiliaire de puériculture"
    Et chaque métier explique pourquoi il me correspond

  Scénario: Je ne peux pas passer à l'étape suivante sans avoir tout répondu
    Étant donné que j'ai commencé le questionnaire
    Quand je demande l'étape suivante sans avoir répondu
    Alors un message m'indique qu'il reste 24 questions sans réponse
