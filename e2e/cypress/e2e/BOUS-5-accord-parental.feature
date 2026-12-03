# language: fr
@BOUS-5
Fonctionnalité: Demander l'accord d'un parent avant de sauvegarder
  En tant qu'élève de moins de 15 ans
  Je veux qu'un parent confirme la sauvegarde de mes résultats
  Afin qu'ils soient conservés dans le respect de la loi

  Scénario: Moins de 15 ans : mes résultats attendent l'accord de mon parent
    Étant donné que je suis connecté avec mon compte Google
    Quand je termine le questionnaire en indiquant avoir moins de 15 ans et l'e-mail de mon parent
    Alors je vois mes 10 pistes de métiers
    Et mon parent reçoit un e-mail avec un lien de confirmation
    Et en revenant plus tard, je vois que l'accord de mon parent est attendu

  Scénario: Mon parent confirme et mes résultats sont sauvegardés
    Étant donné que mon parent a reçu l'e-mail de confirmation
    Quand mon parent ouvre le lien et confirme son accord
    Alors il voit que la sauvegarde est confirmée
    Et en revenant plus tard, je retrouve mes 10 pistes de métiers

  Scénario: Un lien de confirmation inconnu ne sauvegarde rien
    Quand quelqu'un ouvre un lien de confirmation inconnu et confirme
    Alors il voit que le lien n'est pas ou plus valable

  Scénario: 15 ans ou plus : pas besoin d'accord parental
    Étant donné que je suis connecté avec mon compte Google
    Quand je termine le questionnaire en indiquant avoir 15 ans ou plus
    Alors je vois mes 10 pistes de métiers
    Et aucun e-mail n'est envoyé
    Et en revenant plus tard, je retrouve mes 10 pistes de métiers
