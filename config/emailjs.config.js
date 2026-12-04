/**
 * Configuration du formulaire de contact (EmailJS).
 *
 * Ces trois valeurs sont PUBLIQUES par conception : EmailJS les expose côté navigateur.
 * Elles ne permettent PAS de lire votre boîte mail ni de changer le destinataire
 * (l'adresse du destinataire est fixée dans le modèle, sur le tableau de bord EmailJS).
 *
 * NE JAMAIS mettre ici : mot de passe Gmail, mot de passe d'application, clé privée (Private Key).
 *
 * Comment les obtenir : voir README.md, section « Configurer le formulaire de contact ».
 * Tant que les valeurs « YOUR_... » ne sont pas remplacées, le formulaire affiche
 * un message d'erreur clair (il ne prétend jamais avoir envoyé un message).
 */
window.PORTFOLIO_CONFIG = {
  emailjs: {
    publicKey: "YOUR_PUBLIC_KEY", // Account > General > Public Key
    serviceId: "YOUR_SERVICE_ID", // Email Services > (votre service Gmail) > Service ID
    templateId: "YOUR_TEMPLATE_ID", // Email Templates > (votre modèle) > Template ID
  },
};
