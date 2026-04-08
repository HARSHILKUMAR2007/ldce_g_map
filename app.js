// Block coordinates data
const blockCoordinates = {
  0: "23.03467899639271,72.54677427247354",
  principaloffice: "23.034678908966235, 72.54649376595258",
  placementcell: "23.03439767727773, 72.5465505855354",
  electrical: "23.034416114068566, 72.54799778852168",
  1: "23.035155233157184, 72.54744059599702",
  computer: "23.033749102043195, 72.54848602406976",
  ic:"23.03424213751709, 72.54748817523337",
  civil:"23.032908108951684, 72.54799130291457",
  drawinghall:"23.034170053178954, 72.54685272446916",
  5: "23.03365520322358,72.5470120466143",
  appliedmechanics: "23.033426145732747, 72.54632938400134",
  mechanical:"23.033890374753444, 72.54627305407688",
  7: "23.033903045055563,72.54497550212473",
  8: "23.03217162849613, 72.54571300712624",
  9: "23.032114848583404,72.5447544355982",
  10: "23.03310135088139, 72.54533791133449",
  acpc:"23.034916322815274, 72.54791497242554",
  12:"23.03175435653267, 72.54464445353686",
  studentstore:"23.033900702049568, 72.54684416626544",
  ldcemess: "23.031735202872856, 72.54742225064957",
  canteen: "23.03244077360751, 72.54681247311403",
  anexee_building: "23.03310135088139, 72.54533791133449",
  civil_lawn: "23.034748674808732, 72.54681804637993",
  vishwakarma_hall: "23.036113833164507,72.54823872528254",
  cricket_ground: "23.034218031284134, 72.5455452407437",
  civil_drawing_hall: "23.037237960285747,72.54749044802915",
  lrc_library: "23.03578926359241,72.54745093655256",
  principle_office: "23.03384709440613,72.54659706772229",
  hostel_a: "23.03222977024401,72.5476614271206",
  hostel_b: "23.03221033629486, 72.54687565512243",
  hostel_c: "23.03213854650372, 72.54610312237435",
  hostel_d: "23.03238372039962, 72.5485117132196",
  hostel_e: "23.031512154197316,72.5461990511934",
  hostel_g: "23.031056006433698, 72.5446629138894",
  nss_office: "23.0329919209212,72.54895300354781",
  rabdi_tea_stall: "23.03420069487691, 72.54861661632816",
  maingate: "23.035353100841483, 72.54611013142797",
  hostelgate: "23.032824637755542, 72.54925807248254",
  brts: "23.034969598698463, 72.54885861471479",
  amts: "23.03435709908019, 72.54894791498138",
  metro: "23.040774566922423, 72.55297165084528",
};

// Variable to store user's current location
let userCurrentLocation = null;

// Get form elements
const form = document.getElementById("navigationForm");
const sourceSelect = document.getElementById("source");
const destinationSelect = document.getElementById("destination");
const navigateBtn = document.getElementById("navigateBtn");
const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = "block";
  setTimeout(() => {
    errorMessage.style.display = "none";
  }, 5000);
}

// Get user's current location
function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000, // 5 minutes
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const coordinates = `${latitude},${longitude}`;
        userCurrentLocation = coordinates;
        resolve(coordinates);
      },
      (error) => {
        let errorMessage = "Unable to retrieve your location. ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += "Location access denied by user (Turn on your location).";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += "Location information unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage += "Location request timed out.";
            break;
          default:
            errorMessage += "An unknown error occurred.";
            break;
        }
        reject(new Error(errorMessage));
      },
      options
    );
  });
}

// Handle location fetching when "Your Location" is selected
async function handleLocationSelection() {
  const sourceValue = sourceSelect.value;

  if (sourceValue === "current_location") {
    // Show loading state for the dropdown
    sourceSelect.style.opacity = "0.6";
    sourceSelect.disabled = true;

    try {
      showError("📍 Fetching your current location...");
      await getCurrentLocation();
      showError("✅ Location fetched successfully!");
      setTimeout(() => {
        errorMessage.style.display = "none";
      }, 2000);
    } catch (error) {
      showError(error.message);
      // Reset dropdown if location fetch fails
      sourceSelect.value = "";
      userCurrentLocation = null;
    } finally {
      // Reset loading state
      sourceSelect.style.opacity = "1";
      sourceSelect.disabled = false;
    }
  }
}

// Validate selections
function validateSelections(source, destination) {
  if (!source || !destination) {
    showError("Please select both source and destination.");
    return false;
  }

  if (source === destination) {
    showError("Source and destination cannot be the same.");
    return false;
  }

  // Check if we have valid coordinates for current location
  if (source === "current_location" && !userCurrentLocation) {
    showError(
      "Unable to get your current location. Please try again or select a different source."
    );
    return false;
  }

  if (!blockCoordinates[source] && source !== "current_location") {
    showError("Invalid source selection. Please try again.");
    return false;
  }

  if (!blockCoordinates[destination]) {
    showError("Invalid destination selection. Please try again.");
    return false;
  }

  return true;
}

// Handle form submission
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const source = sourceSelect.value;
  const destination = destinationSelect.value;

  if (!validateSelections(source, destination)) {
    return;
  }

  // Show loading state
  loading.style.display = "inline-block";
  navigateBtn.disabled = true;
  navigateBtn.style.transform = "scale(0.98)";

  // Get coordinates
  const sourceCoordinates =
    source === "current_location"
      ? userCurrentLocation
      : blockCoordinates[source];
  const destCoordinates = blockCoordinates[destination];

  // Construct Google Maps URL
  // const mapsUrl = `https://www.google.com/maps/dir/${sourceCoordinates}/${destCoordinates}`;
  // Detect iOS devices
function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

// Open Maps with proper handling for iOS
function openMaps(sourceCoordinates, destCoordinates) {
  const webUrl = `https://www.google.com/maps/dir/${sourceCoordinates}/${destCoordinates}`;

  if (isIOS()) {
    // Try opening Google Maps app on iPhone
    const iosUrl = `comgooglemaps://?saddr=${sourceCoordinates}&daddr=${destCoordinates}&directionsmode=walking`;

    // Try to open Google Maps app
    window.location.href = iosUrl;

    // Fallback to browser Google Maps after small delay (if app not installed)
    setTimeout(() => {
      window.location.href = webUrl;
    }, 3000);

  } else {
    // Normal behavior for Android / Desktop
    window.open(webUrl, "_blank");
  }
}


  // Simulate a brief loading time for better UX
  setTimeout(() => {
    // Open Google Maps in new tab
    // window.open(mapsUrl, "_blank");
    openMaps(sourceCoordinates, destCoordinates);


    // Reset loading state
    loading.style.display = "none";
    navigateBtn.disabled = false;
    navigateBtn.style.transform = "";
  }, 1200);
});

// Add event listeners for preventing same selection
sourceSelect.addEventListener("change", function () {
  const sourceValue = this.value;

  // Handle location fetching for "Your Location" option
  handleLocationSelection();

  const destOptions = destinationSelect.querySelectorAll("option");

  destOptions.forEach((option) => {
    if (option.value === sourceValue && sourceValue !== "") {
      option.disabled = true;
      option.style.color = "#ccc";
    } else {
      option.disabled = false;
      option.style.color = "#333";
    }
  });

  // Reset destination if it's the same as source
  if (destinationSelect.value === sourceValue && sourceValue !== "") {
    destinationSelect.value = "";
  }
});

destinationSelect.addEventListener("change", function () {
  const destValue = this.value;
  const sourceOptions = sourceSelect.querySelectorAll("option");

  sourceOptions.forEach((option) => {
    if (option.value === destValue && destValue !== "") {
      option.disabled = true;
      option.style.color = "#ccc";
    } else {
      option.disabled = false;
      option.style.color = "#333";
    }
  });

  // Reset source if it's the same as destination
  if (sourceSelect.value === destValue && destValue !== "") {
    sourceSelect.value = "";
  }
});

// Add some interactive animations
document.querySelectorAll(".form-select").forEach((select) => {
  select.addEventListener("focus", function () {
    this.parentElement.classList.add("focused");
  });

  select.addEventListener("blur", function () {
    this.parentElement.classList.remove("focused");
  });
});
