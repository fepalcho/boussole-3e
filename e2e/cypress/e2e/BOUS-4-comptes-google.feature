# language: fr
@BOUS-4
Fonctionnalité: Retrouver mes résultats grâce à mon compte
  En tant qu'élève de 3e de 15 ans ou plus
  Je veux me connecter avec mon compte Google
  Afin de retrouver mes pistes de métiers plus tard

  Scénario: Je retrouve mon dernier résultat après m'être reconnecté
    Étant donné que je suis connecté avec mon compte Google
    Et que j'ai terminé le questionnaire
    Quand je me déconnecte puis je me reconnecte
    Alors je retrouve mes 10 pistes de métiers

  Scénario: Je ne vois pas les résultats d'un autre élève
    Étant donné que Léa et Tom ont chacun terminé le questionnaire
    Quand Tom demande les résultats de Léa
    Alors l'accès lui est refusé

  Scénario: Je supprime mon compte et mes réponses
    Étant donné que je suis connecté et que j'ai terminé le questionnaire
    Quand je supprime mon compte
    Alors mes réponses et mes résultats sont effacés
