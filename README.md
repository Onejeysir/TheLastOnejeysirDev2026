# ONEJEYSIRDEV Portfolio

HTML, CSS et JavaScript natif, sans build ni dépendance JS. Seuls CDN : Font Awesome 6.7.2 et Google Fonts (Space Grotesk).

## Lancer
Ouvrir le dossier dans VS Code, clic droit sur `index.html` puis Open with Live Server.

## Arborescence
```
index.html
assets/cv/ · assets/images/ (profile.png, favicon.svg)
styles/base.css (design, animations, responsive) · styles/contact-form.css
scripts/main.js (loader, thème, nav, reveal, typing, curseur) · scripts/contact-form.js
services/contact.service.js · config/emailjs.config.js
```

## À compléter
- **Formulaire** : renseigner les 3 valeurs EmailJS dans `config/emailjs.config.js` (clé publique, service ID, template ID), créer le modèle (variables : from_name, from_email, reply_to, subject, message, sent_from, destinataire jeysonudalric150@gmail.com), puis autoriser ton domaine dans EmailJS. Tester ensuite un envoi réel.
- **Niveaux de compétences** : dans `index.html`, modifier `--lvl:80%` et `aria-valuenow` de chaque carte (valeurs actuelles provisoires).
- **Projets** : pour chaque carte, remplacer la description, les technologies, et activer les boutons en retirant `aria-disabled="true"` et en mettant les vrais liens.
- **Réseaux sociaux** : ajouter une carte dans `.contact-links` seulement quand tu as les URL.
- **Photo** : `profile.png` fait 218 × 250 px, une version d'au moins 800 px serait plus nette.

## Déploiement
Site statique : GitHub Pages, Netlify ou Vercel (dossier racine, sans build).
