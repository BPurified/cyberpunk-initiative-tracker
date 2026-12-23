### Liste non exhaustive des choses en cours et à finir sur la tâche actuelle

# Dans combat.test.ts
removeFighter refuse de retirer le dernier combattant, avec un message qui explique quoi faire :

« Un combat doit compter au moins un combattant. Terminez le combat à la place. »

La fin du combat devient une action à part : dans l'API, ce sera « supprimer le combat » (DELETE /combats/:id), quand on s'en occupera.