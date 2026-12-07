
const hives = [
  { id: "SN-CASA-001", site_id: "SN-CASA", status: "active" },
  { id: "SN-CASA-002", site_id: "SN-CASA", status: "active" },
  { id: "SN-CASA-003", site_id: "SN-CASA", status: "inactive" },
  { id: "SN-DAKAR-001", site_id: "SN-DAKAR", status: "active" },
  { id: "SN-DAKAR-002", site_id: "SN-DAKAR", status: "active" }
];

export function createHivesRepository() {
  return {
   findAll({ site_id } = {}) {
  return site_id
    ? hives.filter(hive => hive.site_id === site_id)
    : hives;
},

    findById(id) {
      return hives.find(hive => hive.id === id);
    }
  };
}
