export function sendProblem(res, status, detail) {
  const titles = {
    400: "Requête invalide",
    401: "Authentification requise",
    403: "Accès refusé",
    404: "Ressource introuvable",
    409: "Conflit",
    413: "Contenu trop volumineux",
    500: "Erreur interne"
  };

  return res
    .status(status)
    .type("application/problem+json")
    .json({
      type: "about:blank",
      title: titles[status] || "Erreur",
      status: status,
      detail: detail
    });
}