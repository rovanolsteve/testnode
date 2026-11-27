TP 1 – Lecture bloquante et lecture en flux

1. Objectif du TP

L'objectif de ce TP est de comprendre la différence entre une lecture de fichier bloquante et une lecture en flux avec Node.js.

Nous avons utilisé un fichier contenant des mesures de poids au format NDJSON. Chaque ligne correspond à une mesure au format JSON.

Le but était de lire les données, de calculer le nombre de mesures et le poids moyen, puis d'observer l'effet de chaque méthode sur la réactivité du serveur.

2. La lecture bloquante

La lecture bloquante utilise la fonction readFileSync() du module node:fs.

Cette fonction lit le fichier entièrement avant de continuer l'exécution du programme.

Pendant cette lecture, Node.js bloque sa boucle d'événements (event loop). Les autres requêtes HTTP, comme une requête vers /ping, doivent donc attendre que la lecture soit terminée.

Cette méthode est simple à utiliser, mais elle peut ralentir le serveur lorsque le fichier est volumineux.

3. La lecture en flux

La lecture en flux utilise createReadStream() du module node:fs et createInterface() du module node:readline.

Contrairement à la lecture bloquante, le fichier est lu progressivement, ligne par ligne, au lieu d'être chargé entièrement en mémoire.

Avec for await...of, le programme traite chaque ligne, transforme son contenu en objet JavaScript avec JSON.parse(), puis récupère la valeur weight_kg pour calculer le poids moyen.

Cette méthode permet au serveur de mieux répondre aux autres requêtes pendant la lecture du fichier.

4. Résultats des tests

Test avec un fichier d'une journée

Pour la lecture bloquante, le programme a traité 4 800 mesures avec un poids moyen de 37,869 kg. L'importation a duré 71,06 ms et le pire temps de réponse de /ping était de 65 ms.

Pour la lecture en flux, le programme a également traité 4 800 mesures avec un poids moyen de 37,869 kg. L'importation a duré 112,29 ms et le pire temps de réponse de /ping était de 45 ms.

Test avec un fichier de trente jours

Pour la lecture bloquante, le programme a traité 144 000 mesures avec un poids moyen de 38,738 kg. L'importation a duré 1019,80 ms et le pire temps de réponse de /ping était de 1018 ms.

Pour la lecture en flux, le programme a également traité 144 000 mesures avec un poids moyen de 38,738 kg. L'importation a duré 696,55 ms et le pire temps de réponse de /ping était de 68 ms.

5. Analyse et débriefing

Pendant ce TP, nous avons comparé deux méthodes de lecture d'un fichier contenant des mesures.

La première méthode utilise readFileSync(). Elle lit tout le fichier en une seule fois et bloque la boucle d'événements de Node.js. Cela empêche temporairement le serveur de traiter normalement les autres requêtes. Avec le fichier de 30 jours, le pire temps de réponse de /ping atteint 1018 ms.

La deuxième méthode utilise createReadStream() et readline pour lire le fichier progressivement, ligne par ligne. Le traitement est effectué sans charger tout le fichier en mémoire. Avec cette méthode, le pire temps de réponse de /ping est seulement de 68 ms pour le fichier de 30 jours.

Les deux méthodes donnent les mêmes résultats : 144 000 mesures et un poids moyen de 38,738 kg. La différence concerne donc principalement la manière dont le serveur effectue le travail et sa capacité à répondre aux autres requêtes pendant l'importation.

Avec le fichier d'une journée, la lecture bloquante est plus rapide en durée totale : 71,06 ms contre 112,29 ms pour la lecture en flux. Cependant, la lecture en flux donne un meilleur temps de réponse de /ping : 45 ms contre 65 ms.

Ce test montre que la lecture en flux n'est pas obligatoirement plus rapide, mais qu'elle permet de préserver la disponibilité du serveur.

6. Conclusion du TP 1 : Lecture bloquante et lecture en flux

Ce TP m'a permis de comprendre la différence entre une lecture bloquante et une lecture en flux avec Node.js.

La lecture bloquante est simple à utiliser, mais elle peut empêcher temporairement le serveur de répondre aux autres requêtes, surtout lorsque le fichier est volumineux.

La lecture en flux permet de traiter les données progressivement et de mieux préserver la réactivité du serveur pendant l'importation.

Conclusion : la lecture en flux est plus adaptée au traitement de fichiers volumineux sur un serveur qui doit rester disponible et continuer à répondre aux requêtes des utilisateurs.