export function sendProblem(res, status, detail) {
  const titles = {
    400: "Requête invalide",
    404: "Ressource introuvable",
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