const validateVehicles = (subCategory, details) => {
    const requiredFields = [
      "brand",
      "model",
      "year",
      "fuelType",
      "kmDriven",
    ];
  
    for (const field of requiredFields) {
      if (!details[field]) {
        return `Vehicle field '${field}' is required`;
      }
    }
  
    if (!["car", "bike", "scooter"].includes(subCategory)) {
      return "Invalid vehicle subCategory";
    }
  
    if (details.year < 1990 || details.year > new Date().getFullYear()) {
      return "Invalid manufacturing year";
    }
  
    return null;
  };

  const validateProperties = (subCategory, details) => {
    const requiredFields = [
      "propertyType",
      "bedrooms",
      "bathrooms",
      "areaSqFt",
    ];
  
    for (const field of requiredFields) {
      if (!details[field]) {
        return `Property field '${field}' is required`;
      }
    }
  
    if (!["flat", "house", "plot"].includes(subCategory)) {
      return "Invalid property subCategory";
    }
  
    return null;
  };
  
  const validateMobiles = (details) => {
    const requiredFields = [
      "brand",
      "model",
      "storage",
      "condition",
    ];
  
    for (const field of requiredFields) {
      if (!details[field]) {
        return `Mobile field '${field}' is required`;
      }
    }
  
    return null;
  };

  const validateAppliances = (details) => {
    const requiredFields = [
      "applianceType",
      "brand",
      "condition",
    ];
  
    for (const field of requiredFields) {
      if (!details[field]) {
        return `Appliance field '${field}' is required`;
      }
    }
  
    return null;
  };
  
  const validateAdDetails = (category, subCategory, details) => {
    if (!details || typeof details !== "object") {
      return "Ad details are required";
    }
  
    switch (category) {
      case "vehicles":
        return validateVehicles(subCategory, details);
  
      case "properties":
        return validateProperties(subCategory, details);
  
      case "mobiles":
        return validateMobiles(details);
  
      case "appliances":
        return validateAppliances(details);
  
      default:
        return "Invalid category";
    }
  };
  
  module.exports = {
    validateAdDetails,
  };
  