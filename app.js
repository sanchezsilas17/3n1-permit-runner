/* 3N1 Permit Runner Pro — static field app. Storage key n3-runner-v1 stays backward compatible. */
(function () {
  "use strict";

  var KEY = "n3-runner-v1";
  var SETTINGS_KEY = "n3-runner-v1-settings";
  var OLD_STEPS = ["estimate", "packet ready", "on the way", "submitted", "corrections", "approved", "paid"];
  var PIPELINE = [
    { id: "intake", label: "Intake", old: "estimate" },
    { id: "docs", label: "Plan Check / Docs", old: "packet ready" },
    { id: "submitted", label: "Submitted", old: "submitted" },
    { id: "corrections", label: "Corrections", old: "corrections" },
    { id: "approved", label: "Approved / Issued", old: "approved" },
    { id: "inspections", label: "Inspections", old: "approved" },
    { id: "finaled", label: "Finaled", old: "paid" }
  ];
  var PAY_STATUSES = ["Quote Sent", "Deposit Paid", "Paid in Full"];

  var CITIES = {
    "El Centro": { where: "1275 Main Street", phone: "(760) 337-4508", hours: "", notes: "", links: [["Permits", "https://www.cityofelcentro.org/164/Permits"], ["Forms", "https://www.cityofelcentro.org/1398/Planning-Applications"], ["Application", "https://www.cityofelcentro.org/DocumentCenter/View/248"]] },
    "Brawley": { where: "205 S Imperial Avenue", phone: "(760) 344-8622", hours: "", notes: "", links: [["Building", "https://www.brawley-ca.gov/departments/development-services/building-division"]] },
    "Calipatria": { where: "125 N Park Avenue", phone: "(760) 348-4141", hours: "", notes: "", links: [["Planning", "https://www.calipatria.com/the-city/departments/planning/"], ["Packet", "http://www.calipatria.com/media/managed/forms/PERMIT_APPLICATION_PACKET_.pdf"], ["City site", "https://www.calipatria.com/"]] },
    "Calexico": { where: "608 Heber Avenue", phone: "(760) 768-2118", hours: "", notes: "", links: [["City site", "https://www.calexico.ca.gov/"]] },
    "Imperial": { where: "420 S Imperial Avenue", phone: "(760) 355-1152", hours: "", notes: "", links: [["Portal", "https://www6.citizenserve.com/Portal/PortalController?Action=showPermit&ctzPagePrefix=Portal_&installationID=211"]] },
    "Holtville": { where: "121 W 5th Street", phone: "(760) 356-2912", hours: "", notes: "", links: [["Building", "https://www.holtville.ca.gov/building-planning/building-and-planning/building-department/"]] },
    "Westmorland": { where: "", phone: "", hours: "", notes: "Contact details are not in the original app. Add the counter address, phone, and hours after you confirm them.", placeholder: true, links: [] },
    "Imperial County": { where: "Civic Access", phone: "County Planning", hours: "", notes: "", links: [["Portal", "https://imperialcountyca-energovweb.tylerhost.net/apps/selfservice#/home"], ["Rules", "https://www.icpds.com/building/requirements"], ["Apply", "https://publicworks.imperialcounty.org/apply/"]] },
    "Imperial County Planning & Development Services": { where: "Civic Access", phone: "County Planning", hours: "", notes: "Same county planning counter listed in the original Cities tab. Confirm hours before you drive.", links: [["Portal", "https://imperialcountyca-energovweb.tylerhost.net/apps/selfservice#/home"], ["Rules", "https://www.icpds.com/building/requirements"], ["Apply", "https://publicworks.imperialcounty.org/apply/"]] },
    "Imperial County Environmental Health": { where: "", phone: "", hours: "", notes: "Food permits for Imperial Valley cities go through County Environmental Health. Phone and hours are not in the original app — add them after you confirm. Fee schedule source already used by this app: icphd.org.", placeholder: true, links: [["EH fees", "https://www.icphd.org/environmental-health/environmental-health-fees"]] }
  };

  var CITY_FEES = {
    "Brawley": { fence: 145, fencemasonry: 145, waterheater: 73, reroof: 218, hvac: 73, furnace: 73, panel: 218, repipe: 218, solar5: 326, solar10: 326, solar15: 326, asof: "Brawley fee schedule eff. Feb 1, 2026; city also adds a processing fee and other add-ons" },
    "Calexico": { fence: 152, fencemasonry: 304, waterheater: 114.5, reroof: 148.84, hvac: 120, furnace: 171.74, panel: 229, solar5: 150, solar10: 300, solar15: 450, asof: "Calexico fee schedule Apr 2026; fence is $152 wood or metal and $304 masonry, each up to 500 linear feet" },
    "Imperial County": { waterheater: 71.8, reroof: 708.21, hvac: 132.27, furnace: 181.44, panel: 162.82, repipe: 47.21, solar5: 500, solar10: 500, solar15: 500, minor: 297.56, asof: "County fee schedule Oct 2023; may be higher now, and plan check or state fees may apply" }
  };
  var FOOD_ASOF = "Imperial County Environmental Health fee schedule adopted 7/29/25 (icphd.org); health permit only, plan review and re-inspection fees are extra";
  var FOOD_FEES = { food_mobile_proc: 459, food_mobile_ltd: 375, food_mobile_non: 330, food_tff3: 50, food_tff15: 283, food_cottageA: 233, food_cottageB: 320 };
  var FOOD_NOTES = {
    food_retail: "No flat fee: the annual permit depends on size and risk ($558 to $1,572), and plan review is time and materials with a $500 to $1,500 deposit. Checklist: EH plan review application and plans, building and fire inspection, health inspection before opening, fictitious business name, seller's permit (CDTFA), CFPM certificate, city business license.",
    food_mobile_proc: "Annual MFF permit, not prorated. Checklist: EH plan review if new or changed, HCD insignia if occupied with plumbing, gas or power, commissary agreement, inspection, fire inspection, seller's permit, fictitious business name, food handler cards, CFPM if required.",
    food_mobile_ltd: "Annual MFF permit, not prorated. Checklist: EH plan review if new or changed, HCD insignia if needed, commissary agreement, inspection, seller's permit, fictitious business name, food handler cards.",
    food_mobile_non: "Annual MFF permit, not prorated. Checklist: plan review if new or changed, commissary agreement if needed, inspection, seller's permit, food handler cards.",
    food_tff3: "For-profit and non-profit are both $50. Apply early: late submittal adds $75. Checklist: TFF application, event organizer permit ($25 per vendor, if there is an organizer), handwash setup, seller's permit for sales, food handler cards.",
    food_tff15: "Filled with the for-profit amount. Non-profit is $141. Late submittal adds $75. Checklist: TFF application, handwash setup, seller's permit, food handler cards. 16 to 25 days is $320 for-profit.",
    food_cottageA: "Class A registration (direct sales of non-hazardous foods). Checklist: CFO application and recipes and labels, food processor card, home kitchen approval, city zoning check, business license.",
    food_cottageB: "Class B permit (direct and indirect sales). Checklist: CFO application, recipes and labels, food processor card, home kitchen inspection, city zoning check, business license.",
    food_handler: "No county fee. Cards come from state-approved providers (ANSI accredited) and are priced by the provider. Checklist: food handler card for staff, CFPM (ServSafe Manager or similar) for the manager.",
    food_bizlic: "Fee set by the city or county, not auto-filled. Checklist: fictitious business name, seller's permit, zoning check, health permit proof, fire inspection."
  };

  var WORK_TYPES = [
    ["", "Other / not listed"],
    ["fence", "Fence (wood or metal)"],
    ["fencemasonry", "Fence (block or masonry wall)"],
    ["patio", "Patio / shade structure"],
    ["adu", "ADU / remodel"],
    ["waterheater", "Water heater"],
    ["reroof", "Reroof"],
    ["hvac", "AC replacement"],
    ["furnace", "Furnace or heat pump"],
    ["panel", "Electrical panel upgrade"],
    ["repipe", "Repipe or gas line"],
    ["solar5", "Solar up to 5 kW"],
    ["solar10", "Solar 5 to 10 kW"],
    ["solar15", "Solar 10 to 15 kW"],
    ["minor", "Minor electrical or plumbing"],
    ["ti", "Commercial TI"],
    ["food_retail", "Food: Restaurant / retail food facility"],
    ["food_mobile_proc", "Food: Mobile food truck, processing"],
    ["food_mobile_ltd", "Food: Mobile food truck, limited prep"],
    ["food_mobile_non", "Food: Mobile food cart, non-processing"],
    ["food_tff3", "Food: Temporary food event, 1 to 3 days"],
    ["food_tff15", "Food: Temporary food event, 4 to 15 days"],
    ["food_cottageA", "Food: Cottage food, Class A"],
    ["food_cottageB", "Food: Cottage food, Class B"],
    ["food_handler", "Food: Food handler or manager card"],
    ["food_bizlic", "Food: Business license for food business"]
  ];

  var DOC_LISTS = {
    generic: ["Completed permit application", "Owner or contractor authorization", "Site address and APN", "Scope of work", "Photos of existing conditions"],
    fence: ["Completed permit application", "Plot plan with property lines", "Fence height, material, and length", "Gate locations", "Owner authorization"],
    patio: ["Completed permit application", "Site plan with setbacks", "Shade or patio dimensions", "Structural details if covered", "Owner authorization"],
    adu: ["Completed permit application", "Existing and proposed floor plans", "Site plan", "Owner information", "Contractor license if applicable"],
    roof: ["Completed permit application", "Roof plan", "Material / panel layout", "Electrical notes if solar", "Owner authorization"],
    food: ["Health permit application", "Menu or food list", "Floor or unit layout", "Commissary or kitchen approval if required", "Food handler cards"],
    ti: ["Completed permit application", "Existing and proposed floor plan", "Occupancy / use", "Contractor information", "Owner authorization"]
  };

  var FOOD_STAMPS = {
    sink3: ["3-comp sink", "rect"], hand: ["Handwash", "circle"], prep: ["Prep table", "rect"], fridge: ["Fridge", "rect"], hood: ["Hood", "rect"],
    grease: ["Grease trap", "circle"], trash: ["Trash", "circle"], toilet: ["Restroom", "circle"], booth: ["Booth outline", "outline"], canopy: ["Canopy", "outline"],
    mop: ["Mop sink", "rect"], dry: ["Dry storage", "rect"], water: ["Water tank", "circle"], waste: ["Waste tank", "circle"], cook: ["Cook line", "rect"], door: ["Door", "line"]
  };
  function pick(map, keys) { return keys.map(function (k) { return [k, map[k][0], map[k][1]]; }); }
  var DRAW_KITS = {
    generic: { title: "Draw on the plan", tpl: "room", stamps: [], checklist: [], fee: "", hint: "" },
    food_retail: { title: "Food facility floor plan", tpl: "room", fee: "400", hint: "Place each fixture, then draw walls, doors and plumbing lines.", stamps: pick(FOOD_STAMPS, ["sink3", "hand", "prep", "fridge", "hood", "grease", "trash", "toilet", "mop", "dry", "cook", "door"]), checklist: ["Scale and north arrow, room dimensions", "Equipment layout with each item labeled", "3-compartment warewash sink and drainboards", "Handwash sinks at prep and in restrooms", "Mop or janitorial sink", "Hood and exhaust over cooking equipment", "Grease trap or interceptor location", "Restrooms for customers and employees", "Refrigeration and dry storage", "Trash and recycling area", "Floor, wall and ceiling finish schedule", "Confirm what the county plan check expects"] },
    food_mobile: { title: "Mobile food facility layout", tpl: "truck", fee: "250", hint: "Top view of the truck or cart interior.", stamps: pick(FOOD_STAMPS, ["sink3", "hand", "prep", "fridge", "hood", "cook", "water", "waste", "trash", "door"]), checklist: ["Unit length and width, serving window", "3-compartment sink (or approved alternative)", "Handwash sink with hot and cold water", "Fresh and waste water tank sizes", "Cooking equipment and hood", "Refrigeration, prep surfaces", "Commissary name and address", "Propane and power sources", "Confirm what the county plan check expects"] },
    food_temp: { title: "Temporary food booth layout", tpl: "booth", fee: "150", hint: "Booth top view.", stamps: pick(FOOD_STAMPS, ["booth", "canopy", "sink3", "hand", "prep", "fridge", "cook", "trash", "water", "waste"]), checklist: ["Booth size and overhead covering", "Handwash station", "Warewash setup or single-use utensils", "Food prep and cooking layout", "Cold holding and thermometer", "Water supply and wastewater container", "Trash container", "Confirm what the county plan check expects"] },
    food_cottage: { title: "Home kitchen layout", tpl: "room", fee: "150", hint: "Sketch the home kitchen areas used for the food.", stamps: pick(FOOD_STAMPS, ["sink3", "hand", "prep", "fridge", "dry", "trash", "door"]), checklist: ["Kitchen layout with sink, prep and storage areas", "Where food, packaging and ingredients are stored", "Handwashing sink location", "Confirm what the county expects"] },
    fence: { title: "Fence plot plan", tpl: "lot", fee: "150", hint: "Draw the property line and fence run.", stamps: [["post", "Post", "circle"], ["gate", "Gate", "line"], ["corner", "Corner post", "circle"], ["house", "House", "outline"], ["drive", "Driveway", "outline"], ["sbf", "Front setback", "rect"], ["sbs", "Side setback", "rect"], ["sbr", "Rear setback", "rect"]], checklist: ["Property lines with lengths", "Fence location and total length", "Height and material", "Gate locations and widths", "Setbacks from street and sides", "Corner visibility triangle if near an intersection"] },
    waterheater: { title: "Water heater layout", tpl: "closet", fee: "150", hint: "Closet or garage view.", stamps: [["tank", "Tank", "circle"], ["tpr", "TPR discharge", "line"], ["gas", "Gas line", "line"], ["vent", "Vent", "circle"], ["straps", "Seismic straps", "line"], ["pan", "Drain pan", "outline"], ["shutoff", "Shutoff valve", "circle"], ["door", "Door", "line"]], checklist: ["Tank location and size", "TPR discharge pipe", "Gas line, shutoff and sediment trap", "Vent route and clearance", "Two seismic straps", "Drain pan if required", "Expansion tank if required"] },
    solar: { title: "Roof and panel layout", tpl: "roof", fee: "250", hint: "Roof outline with panel arrays.", stamps: [["array", "Panel array", "rect"], ["inv", "Inverter", "rect"], ["main", "Main panel", "rect"], ["disc", "AC disconnect", "rect"], ["meter", "Meter", "circle"], ["conduit", "Conduit run", "line"], ["setback", "Fire setback", "outline"], ["north", "North", "circle"]], checklist: ["Roof plan with dimensions and pitch", "Panel array locations and count", "Fire access pathways and setbacks", "Inverter and disconnect locations", "Main service panel and meter", "Conduit routing", "Site address and north arrow"] },
    panel: { title: "Electrical panel location", tpl: "closet", fee: "150", hint: "Wall or room view.", stamps: [["main", "Main panel", "rect"], ["meter", "Meter", "circle"], ["sub", "Subpanel", "rect"], ["ground", "Ground rod", "circle"], ["conduit", "Conduit run", "line"], ["clear", "Working clearance", "outline"], ["door", "Door", "line"]], checklist: ["Panel location with working clearance", "Meter location", "Service conduit route", "Grounding electrode", "Panel schedule or circuit count"] }
  };
  var DRAW_MAP = { food_retail: "food_retail", food_mobile_proc: "food_mobile", food_mobile_ltd: "food_mobile", food_mobile_non: "food_mobile", food_tff3: "food_temp", food_tff15: "food_temp", food_cottageA: "food_cottage", food_cottageB: "food_cottage", fence: "fence", fencemasonry: "fence", waterheater: "waterheater", solar5: "solar", solar10: "solar", solar15: "solar", reroof: "solar", panel: "panel" };

  var I18N = {
    en: {
      quote: "QUOTE", invoice: "INVOICE", billTo: "Bill to", work: "Work", cityFee: "City / County permit fee", runner: "3N1 Runner Service Fee", addons: "Add-ons", rush: "Rush fee", total: "Total", deposit: "Deposit paid", balance: "Balance due", status: "Payment status", unpaid: "Unpaid", quoteSent: "Quote Sent", depositPaid: "Deposit Paid", paidFull: "Paid in Full",
      note: "City fees are paid in the applicant name. The customer stays the permit holder.", thanks: "Thank you. Erica Sanchez, 3N1 Permit Runner, Calipatria, CA · (442) 230-1823",
      venmo: "Venmo @Erica-Sanchez-245", cash: "Cash App $SanchezErica17", copy: "Copy for Text / WhatsApp", share: "Share", print: "Print / Save PDF", pay: "Payment QR codes"
    },
    es: {
      quote: "COTIZACIÓN", invoice: "FACTURA", billTo: "Cliente", work: "Trabajo", cityFee: "Tarifa de permiso de la ciudad / condado", runner: "Tarifa de servicio 3N1", addons: "Extras", rush: "Tarifa urgente", total: "Total", deposit: "Depósito pagado", balance: "Saldo pendiente", status: "Estado de pago", unpaid: "Sin pagar", quoteSent: "Cotización enviada", depositPaid: "Depósito pagado", paidFull: "Pagado completo",
      note: "Las tarifas de la ciudad se pagan a nombre del solicitante. El cliente sigue siendo el titular del permiso.", thanks: "Gracias. Erica Sanchez, 3N1 Permit Runner, Calipatria, CA · (442) 230-1823",
      venmo: "Venmo @Erica-Sanchez-245", cash: "Cash App $SanchezErica17", copy: "Copiar para texto / WhatsApp", share: "Compartir", print: "Imprimir / Guardar PDF", pay: "Códigos QR de pago"
    }
  };

  var storageOK = true;
  var jobs = [];
  var settings = { cities: {}, lang: "en", feePresets: { simple: 125, corrections: 75, county: 150 } };
  var state = { view: "home", job: null, quoteLang: "en", search: "", stage: "", city: "", edit: null, tool: "menu", planGrid: true, drawKit: "generic", drawOps: [], signJob: 0, scanJob: 0 };
  var feeAuto = true;

  function readStore(k) { try { return localStorage.getItem(k); } catch (e) { storageOK = false; return null; } }
  function writeStore(k, v) { localStorage.setItem(k, v); }
  function uid() { return "j" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) {
    var m = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return m[c]; });
  }
  function money(n) { return "$" + (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace(/\.00$/, ""); }
  function num(n) { return Number(n) || 0; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove("on"); }, 2200);
  }

  function pipelineFromOld(status, paid) {
    var s = String(status || "").toLowerCase().trim();
    if (paid || s === "paid") return "finaled";
    if (s === "estimate") return "intake";
    if (s === "packet ready" || s === "on the way") return "docs";
    if (s === "submitted") return "submitted";
    if (s === "corrections") return "corrections";
    if (s === "approved") return "approved";
    var hit = PIPELINE.filter(function (p) { return p.id === s; })[0];
    return hit ? hit.id : "intake";
  }
  function oldFromPipeline(id, paid) {
    if (paid || id === "finaled") return "paid";
    var hit = PIPELINE.filter(function (p) { return p.id === id; })[0];
    return hit ? hit.old : "estimate";
  }
  function payStatusOf(j) {
    if (j.paymentStatus) return j.paymentStatus;
    if (j.paid) return "Paid in Full";
    if (num(j.deposit) > 0) return "Deposit Paid";
    return "";
  }
  function jobTotal(j) { return num(j.fee) + num(j.cityFee) + num(j.addons) + num(j.rushFee); }
  function jobBalance(j) {
    if (j.paid || payStatusOf(j) === "Paid in Full") return 0;
    return Math.max(0, jobTotal(j) - num(j.deposit));
  }
  function jobCollected(j) {
    if (j.paid || payStatusOf(j) === "Paid in Full") return jobTotal(j);
    return num(j.deposit);
  }
  function expenseTotal(j) {
    return (j.expenses || []).reduce(function (sum, e) { return sum + num(e.cityFees) + num(e.printing); }, 0);
  }
  function milesTotal(j) {
    return (j.expenses || []).reduce(function (sum, e) { return sum + num(e.miles); }, 0);
  }

  function migrateJob(j) {
    if (!j || typeof j !== "object") return null;
    if (!j.id) j.id = uid();
    if (!j.scans) j.scans = [];
    if (j.signature == null) j.signature = "";
    if (j.paid == null) j.paid = false;
    if (!j.pipeline) j.pipeline = pipelineFromOld(j.status, j.paid);
    if (!j.status) j.status = oldFromPipeline(j.pipeline, j.paid);
    if (j.addons == null) j.addons = 0;
    if (j.rushFee == null) j.rushFee = 0;
    if (j.deposit == null) j.deposit = 0;
    if (!j.corrections) j.corrections = [];
    if (!j.inspections) j.inspections = [];
    if (!j.docs) j.docs = {};
    if (!j.expenses) j.expenses = [];
    if (!j.paymentStatus) j.paymentStatus = payStatusOf(j);
    if (!j.createdAt) j.createdAt = new Date().toISOString();
    j.updatedAt = j.updatedAt || j.createdAt;
    return j;
  }

  function load() {
    var raw = readStore(KEY) || readStore(KEY + "-backup");
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) jobs = parsed.map(migrateJob).filter(Boolean);
      } catch (e) {
        try { writeStore(KEY + "-corrupt", raw); } catch (e2) {}
      }
    }
    var sraw = readStore(SETTINGS_KEY);
    if (sraw) {
      try {
        var s = JSON.parse(sraw);
        if (s && typeof s === "object") {
          settings.cities = s.cities || {};
          settings.lang = s.lang || "en";
          if (s.feePresets) settings.feePresets = s.feePresets;
        }
      } catch (e) {}
    }
  }

  function save() {
    jobs = jobs.map(migrateJob);
    try {
      var data = JSON.stringify(jobs);
      writeStore(KEY, data);
      writeStore(KEY + "-backup", data);
      writeStore(SETTINGS_KEY, JSON.stringify(settings));
      if (readStore(KEY) !== data) throw new Error("not saved");
    } catch (e) {
      if (storageOK) {
        storageOK = false;
        alert("This browser is blocking saving, so clients will disappear when you close the page. Open the app in Safari or Chrome (not inside another app, and not in private mode).");
      }
    }
  }

  function cityInfo(name) {
    var base = CITIES[name] || { where: "", phone: "", hours: "", notes: "", links: [], placeholder: true };
    var over = settings.cities[name] || {};
    return {
      where: over.where != null ? over.where : base.where,
      phone: over.phone != null ? over.phone : base.phone,
      hours: over.hours != null ? over.hours : base.hours,
      notes: over.notes != null ? over.notes : base.notes,
      links: base.links || [],
      placeholder: !!base.placeholder
    };
  }

  function docsFor(type) {
    if (!type) return DOC_LISTS.generic;
    if (type.indexOf("food_") === 0) return DOC_LISTS.food;
    if (type === "fence" || type === "fencemasonry") return DOC_LISTS.fence;
    if (type === "patio") return DOC_LISTS.patio;
    if (type === "adu") return DOC_LISTS.adu;
    if (type === "reroof" || type.indexOf("solar") === 0) return DOC_LISTS.roof;
    if (type === "ti") return DOC_LISTS.ti;
    return DOC_LISTS.generic;
  }

  function autoCityFee(city, type) {
    if (type && FOOD_NOTES[type]) return FOOD_FEES[type];
    var row = CITY_FEES[city];
    return row && type ? row[type] : undefined;
  }
  function feeNote(city, type) {
    if (type && FOOD_NOTES[type]) {
      var fv = FOOD_FEES[type];
      return (fv !== undefined ? "Auto-filled health permit fee. " + FOOD_ASOF + ". " : "") + FOOD_NOTES[type];
    }
    var row = CITY_FEES[city];
    var v = row && type ? row[type] : undefined;
    if (v !== undefined) return "Auto-filled base fee. " + row.asof + ". Confirm with the city.";
    return type ? "No confirmed fee for this city and work type. Enter it yourself." : "";
  }

  function filteredJobs() {
    var q = (state.search || "").toLowerCase();
    return jobs.map(function (j, i) { return { j: j, i: i }; }).filter(function (row) {
      var j = row.j;
      if (state.stage && j.pipeline !== state.stage) return false;
      if (state.city && j.city !== state.city) return false;
      if (!q) return true;
      return [j.customer, j.address, j.city, j.work, j.phone, j.permitNumber, j.apn].join(" ").toLowerCase().indexOf(q) !== -1;
    });
  }

  function overdue(j) {
    if (!j.followUpDate) return false;
    if (j.pipeline === "finaled") return false;
    return j.followUpDate < today();
  }

  function setView(name, jobIndex) {
    state.view = name;
    if (jobIndex != null) state.job = jobIndex;
    render();
    window.scrollTo(0, 0);
  }

  function navOn(name) {
    document.querySelectorAll(".nav button").forEach(function (b) { b.classList.toggle("on", b.dataset.view === name); });
  }

  function jobCard(j, i) {
    var bal = jobBalance(j);
    return "<article class='job' data-open='" + i + "'><div class='row spread'><h3>" + esc(j.customer) + "</h3><span class='pill blue'>" + esc(labelOf(j.pipeline)) + "</span></div>"
      + "<p class='muted'>" + esc(j.address) + " · " + esc(j.city) + "</p>"
      + "<p>" + esc(j.work || "Permit run") + "</p>"
      + "<div class='pills'><span class='pill'>" + money(j.fee) + " runner</span><span class='pill'>" + money(j.cityFee) + " city</span>"
      + (bal ? "<span class='pill warn'>Due " + money(bal) + "</span>" : "<span class='pill ok'>Paid</span>")
      + (overdue(j) ? "<span class='pill bad'>Follow-up overdue</span>" : "")
      + "</div></article>";
  }

  function labelOf(id) {
    var hit = PIPELINE.filter(function (p) { return p.id === id; })[0];
    return hit ? hit.label : id;
  }

  function renderHome() {
    var collected = jobs.reduce(function (s, j) { return s + jobCollected(j); }, 0);
    var outstanding = jobs.reduce(function (s, j) { return s + jobBalance(j); }, 0);
    var active = jobs.filter(function (j) { return j.pipeline !== "finaled"; }).length;
    var overdueN = jobs.filter(overdue).length;
    var queue = jobs.map(function (j, i) { return { j: j, i: i }; }).filter(function (row) {
      return overdue(row.j) || jobBalance(row.j) > 0 || (row.j.pipeline !== "finaled" && row.j.pipeline !== "intake");
    }).slice(0, 8);
    var html = "<div class='stats'>"
      + "<div class='stat'><span>Collected</span><b>" + money(collected) + "</b></div>"
      + "<div class='stat'><span>Outstanding</span><b>" + money(outstanding) + "</b></div>"
      + "<div class='stat'><span>Active jobs</span><b>" + active + "</b></div>"
      + "<div class='stat'><span>Overdue</span><b>" + overdueN + "</b></div></div>";
    html += "<div class='row' style='margin-bottom:12px'><button class='btn brass' data-go='estimate'>New estimate</button><button class='btn ghost' data-go='quote'>Open quotes</button></div>";
    html += "<h2>Action queue</h2>";
    html += queue.length ? queue.map(function (row) { return jobCard(row.j, row.i); }).join("") : "<div class='empty'>No follow-ups or unpaid balances right now.</div>";
    html += "<h2 style='margin-top:18px'>By stage</h2><div class='pills'>";
    PIPELINE.forEach(function (p) {
      var n = jobs.filter(function (j) { return j.pipeline === p.id; }).length;
      html += "<button class='chip ghost' data-filter-stage='" + p.id + "'>" + esc(p.label) + " · " + n + "</button>";
    });
    html += "</div>";
    return html;
  }

  function renderJobs() {
    var shown = filteredJobs();
    var cities = uniqueCities();
    var html = "<input class='search' id='jobSearch' type='search' placeholder='Search name, address, permit #, APN' value='" + esc(state.search) + "' />";
    html += "<div class='filters'><select id='stageFilter'><option value=''>All stages</option>" + PIPELINE.map(function (p) { return "<option value='" + p.id + "'" + (state.stage === p.id ? " selected" : "") + ">" + p.label + "</option>"; }).join("") + "</select>";
    html += "<select id='cityFilter'><option value=''>All cities</option>" + cities.map(function (c) { return "<option" + (state.city === c ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></div>";
    html += !jobs.length ? "<div class='empty'>No work yet. Open Estimate and price the job on site.</div>" : (!shown.length ? "<div class='empty'>No jobs match those filters.</div>" : shown.map(function (row) { return jobCard(row.j, row.i); }).join(""));
    return html;
  }

  function uniqueCities() {
    var map = {};
    jobs.forEach(function (j) { if (j.city) map[j.city] = true; });
    Object.keys(CITIES).forEach(function (c) { map[c] = true; });
    return Object.keys(map);
  }

  function cityOptions(selected) {
    return ["El Centro", "Brawley", "Calipatria", "Calexico", "Imperial", "Holtville", "Westmorland", "Imperial County", "Imperial County Environmental Health"].map(function (c) {
      return "<option" + (selected === c ? " selected" : "") + ">" + c + "</option>";
    }).join("");
  }

  function renderEstimate() {
    var j = state.edit != null ? jobs[state.edit] : null;
    var html = "<h2>" + (j ? "Edit job" : "Estimate") + "</h2>";
    html += "<label>Customer</label><input id='eCustomer' value='" + esc(j ? j.customer : "") + "' placeholder='Name' />";
    html += "<label>Phone</label><input id='ePhone' value='" + esc(j ? j.phone : "") + "' placeholder='(760) 000-0000' />";
    html += "<label>Address</label><input id='eAddress' value='" + esc(j ? j.address : "") + "' placeholder='Street, city' />";
    html += "<label>City / Agency</label><select id='eCity'>" + cityOptions(j ? j.city : "Calipatria") + "</select>";
    html += "<label>Work type</label><select id='eWorkType'>" + WORK_TYPES.map(function (w) { return "<option value='" + w[0] + "'" + (j && j.workType === w[0] ? " selected" : "") + ">" + w[1] + "</option>"; }).join("") + "</select>";
    html += "<label>Work</label><textarea id='eWork' placeholder='Water heater swap, fence, reroof'>" + esc(j ? j.work : "") + "</textarea>";
    html += "<label>3N1 runner fee</label><input id='eFee' type='number' value='" + (j ? j.fee : settings.feePresets.simple) + "' />";
    html += "<label>City / County fee, their card</label><input id='eCityFee' type='number' placeholder='Auto-fills; blank if unknown' value='" + (j && j.cityFee != null ? j.cityFee : "") + "' />";
    html += "<p class='note' id='feeNote'></p>";
    html += "<label>Add-ons</label><input id='eAddons' type='number' value='" + (j ? j.addons || 0 : 0) + "' />";
    html += "<label>Rush fee</label><input id='eRush' type='number' value='" + (j ? j.rushFee || 0 : 0) + "' />";
    html += "<label>Deposit paid</label><input id='eDeposit' type='number' value='" + (j ? j.deposit || 0 : 0) + "' />";
    html += "<button class='primary' id='saveEstimate'>" + (j ? "Save changes to this job" : "Save estimate and start job") + "</button>";
    html += "<p class='note'>Simple run is $125. Corrections trip is $75. County portal help is $150. Collect your fee before you drive.</p>";
    return html;
  }

  function renderJob() {
    var i = state.job, j = jobs[i];
    if (!j) return "<div class='empty'>Job not found.</div>";
    var html = "<button class='ghost' data-go='jobs'>Back to jobs</button>";
    html += "<article class='card'><div class='row spread'><h2>" + esc(j.customer) + "</h2><span class='pill blue'>" + esc(labelOf(j.pipeline)) + "</span></div>";
    html += "<p>" + esc(j.address) + " · " + esc(j.city) + "</p><p>" + esc(j.work || "") + "</p>";
    html += "<p class='muted'>Phone: " + esc(j.phone || "none") + "</p>";
    html += "<div class='pipeline'>" + PIPELINE.map(function (p) {
      var idx = PIPELINE.findIndex(function (x) { return x.id === j.pipeline; });
      var me = PIPELINE.findIndex(function (x) { return x.id === p.id; });
      return "<button class='stage" + (p.id === j.pipeline ? " on" : me < idx ? " done" : "") + "' data-stage='" + p.id + "'>" + esc(p.label) + "</button>";
    }).join("") + "</div>";
    html += "<div class='row'><button class='ghost' data-advance='" + i + "'>Next stage</button>";
    if (j.phone) html += "<a class='ghost btn' href='tel:" + esc(j.phone) + "'>Call</a>";
    html += "<a class='ghost btn' target='_blank' rel='noopener' href='https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent((j.address || "") + " " + (j.city || "")) + "'>Map</a>";
    html += "<button class='ghost' data-edit='" + i + "'>Edit pricing</button>";
    html += "<button class='btn blue' data-quote='" + i + "'>Quote / Invoice</button></div></article>";

    html += "<article class='card'><h3>Permit details</h3>";
    html += "<label>Permit / Application #</label><input data-field='permitNumber' value='" + esc(j.permitNumber || "") + "' />";
    html += "<label>APN / Parcel</label><input data-field='apn' value='" + esc(j.apn || "") + "' />";
    html += "<label>Next follow-up</label><input data-field='followUpDate' type='date' value='" + esc(j.followUpDate || "") + "' />";
    html += "<label>Payment status</label><select data-field='paymentStatus'><option value=''>Unpaid</option>" + PAY_STATUSES.map(function (s) { return "<option" + (payStatusOf(j) === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>";
    html += "<label>Deposit paid</label><input data-field='deposit' type='number' value='" + num(j.deposit) + "' />";
    html += "<p>Total " + money(jobTotal(j)) + " · Balance " + money(jobBalance(j)) + "</p></article>";

    html += "<article class='card'><h3>City corrections / redlines</h3><div id='corrList'>";
    (j.corrections || []).forEach(function (c, n) {
      html += "<div class='check" + (c.done ? " done" : "") + "'><input type='checkbox' data-corr='" + n + "'" + (c.done ? " checked" : "") + " /><span>" + esc(c.text) + "</span><button class='ghost' data-corr-edit='" + n + "'>Edit</button></div>";
    });
    html += "</div><label>Add correction</label><input id='corrText' placeholder='Plan check note' /><button class='ghost' id='addCorr'>Add correction</button></article>";

    html += "<article class='card'><h3>Inspection log</h3>";
    (j.inspections || []).forEach(function (ins, n) {
      html += "<div class='card'><b>" + esc(ins.type) + "</b> · " + esc(ins.date) + " · <span class='pill'>" + esc(ins.status) + "</span><p class='muted'>" + esc(ins.notes || "") + "</p><button class='ghost' data-ins-del='" + n + "'>Remove</button></div>";
    });
    html += "<label>Type</label><input id='insType' placeholder='Footing, rough, final' />";
    html += "<label>Date</label><input id='insDate' type='date' value='" + today() + "' />";
    html += "<label>Status</label><select id='insStatus'><option>Pending</option><option>Pass</option><option>Fail</option></select>";
    html += "<label>Inspector notes</label><textarea id='insNotes'></textarea>";
    html += "<button class='ghost' id='addIns'>Add inspection</button></article>";

    html += renderDocs(j, i);
    html += renderSms(j);
    html += renderExpenses(j);
    html += "<button class='btn danger' data-del='" + i + "'>Delete job</button>";
    return html;
  }

  function renderDocs(j) {
    var list = docsFor(j.workType);
    var html = "<article class='card'><h3>Document intake</h3>";
    list.forEach(function (item) {
      var on = !!(j.docs && j.docs[item]);
      html += "<label class='check" + (on ? " done" : "") + "'><input type='checkbox' data-doc='" + esc(item) + "'" + (on ? " checked" : "") + " /><span>" + esc(item) + "</span></label>";
    });
    html += "<div class='row'><button class='ghost' data-missing='en'>Text missing docs EN</button><button class='ghost' data-missing='es'>Text missing docs ES</button></div></article>";
    return html;
  }

  function missingDocs(j) {
    return docsFor(j.workType).filter(function (item) { return !(j.docs && j.docs[item]); });
  }
  function missingText(j, lang) {
    var miss = missingDocs(j);
    if (lang === "es") return "Hola " + (j.customer || "") + ", para el permiso en " + (j.city || "") + " todavía faltan: " + (miss.join(", ") || "nada, el paquete está completo") + ". — Erica, 3N1 Permit Runner";
    return "Hi " + (j.customer || "") + ", for the " + (j.city || "") + " permit we still need: " + (miss.join(", ") || "nothing, the packet is complete") + ". — Erica, 3N1 Permit Runner";
  }

  function smsTemplates(j, lang) {
    var name = j.customer || "";
    var city = j.city || "";
    var work = j.work || "permit";
    if (lang === "es") {
      return [
        ["Enviado", "Hola " + name + ", ya entregué el paquete de " + work + " en " + city + ". Le aviso cuando haya noticias."],
        ["Correcciones", "Hola " + name + ", " + city + " pidió correcciones para " + work + ". Le mando la lista para completar el paquete."],
        ["Aprobado", "Hola " + name + ", el permiso de " + work + " en " + city + " ya está aprobado / listo."],
        ["Inspección", "Hola " + name + ", la inspección de " + work + " en " + city + " ya está programada."],
        ["Pago", "Hola " + name + ", recordatorio de pago para " + work + ". Saldo: " + money(jobBalance(j)) + ". Venmo @Erica-Sanchez-245 o Cash App $SanchezErica17."]
      ];
    }
    return [
      ["Submitted", "Hi " + name + ", I submitted the " + work + " packet at " + city + " City Hall. I will update you when they respond."],
      ["Corrections", "Hi " + name + ", " + city + " asked for corrections on " + work + ". I will send the list so we can complete the packet."],
      ["Approved", "Hi " + name + ", the " + work + " permit in " + city + " is approved / ready."],
      ["Inspection", "Hi " + name + ", the inspection for " + work + " in " + city + " is scheduled."],
      ["Payment", "Hi " + name + ", payment reminder for " + work + ". Balance due: " + money(jobBalance(j)) + ". Venmo @Erica-Sanchez-245 or Cash App $SanchezErica17."]
    ];
  }

  function renderSms(j) {
    var html = "<article class='card'><h3>Client update texts</h3><div class='row'><button class='ghost' data-smslang='en'>EN</button><button class='ghost' data-smslang='es'>ES</button></div>";
    smsTemplates(j, state.smsLang || "en").forEach(function (t, n) {
      html += "<button class='helpq ghost' data-sms='" + n + "' style='width:100%;text-align:left;margin-top:8px'>" + esc(t[0]) + "</button>";
    });
    html += "<textarea id='smsBox' readonly></textarea><div class='row'><button class='ghost' id='copySms'>Copy text</button><button class='ghost' id='shareSms'>Share</button></div></article>";
    return html;
  }

  function renderExpenses(j) {
    var html = "<article class='card'><h3>Expenses and mileage</h3>";
    html += "<p>Miles " + milesTotal(j) + " · Out of pocket " + money(expenseTotal(j)) + " · Net " + money(num(j.fee) + num(j.addons) + num(j.rushFee) - expenseTotal(j)) + "</p>";
    (j.expenses || []).forEach(function (e, n) {
      html += "<p class='muted'>" + esc(e.date) + " · " + num(e.miles) + " mi · city " + money(e.cityFees) + " · print " + money(e.printing) + " · " + esc(e.notes || "") + " <button class='ghost' data-exp-del='" + n + "'>Remove</button></p>";
    });
    html += "<label>Miles</label><input id='exMiles' type='number' value='0' />";
    html += "<label>City fees paid out of pocket</label><input id='exCity' type='number' value='0' />";
    html += "<label>Printing / copies</label><input id='exPrint' type='number' value='0' />";
    html += "<label>Notes</label><input id='exNotes' />";
    html += "<button class='ghost' id='addExp'>Add expense</button></article>";
    return html;
  }

  function payLabel(j, lang) {
    var t = I18N[lang] || I18N.en;
    var s = payStatusOf(j);
    if (s === "Paid in Full") return t.paidFull;
    if (s === "Deposit Paid") return t.depositPaid;
    if (s === "Quote Sent") return t.quoteSent;
    return t.unpaid;
  }

  function quoteText(j, lang) {
    var t = I18N[lang] || I18N.en;
    var kind = (j.paid || payStatusOf(j) === "Paid in Full") ? t.invoice : t.quote;
    return "3N1 PERMIT RUNNER " + kind + "\n" + t.billTo + ": " + (j.customer || "") + "\n" + (j.address || "") + " · " + (j.city || "") + "\n" + t.work + ": " + (j.work || "Permit run") + "\n"
      + t.cityFee + ": " + money(j.cityFee) + "\n" + t.runner + ": " + money(j.fee) + "\n" + t.addons + ": " + money(j.addons) + "\n" + t.rush + ": " + money(j.rushFee) + "\n"
      + t.total + ": " + money(jobTotal(j)) + "\n" + t.deposit + ": " + money(j.deposit) + "\n" + t.balance + ": " + money(jobBalance(j)) + "\n" + t.status + ": " + payLabel(j, lang) + "\n"
      + t.note + "\n" + t.venmo + "\n" + t.cash + "\n" + t.thanks;
  }

  function renderQuote() {
    var i = state.job;
    if (i == null || !jobs[i]) {
      return "<h2>Quotes and invoices</h2>" + (jobs.length ? jobs.map(function (j, n) { return jobCard(j, n).replace("data-open=", "data-quote="); }).join("") : "<div class='empty'>Save an estimate first, then open a client quote.</div>");
    }
    var j = jobs[i];
    var lang = state.quoteLang || "en";
    var t = I18N[lang];
    var kind = (j.paid || payStatusOf(j) === "Paid in Full") ? t.invoice : t.quote;
    var html = "<div class='no-print row spread'><button class='ghost' data-go='job'>Back</button><div class='lang'><button data-lang='en' class='" + (lang === "en" ? "on" : "") + "'>EN</button><button data-lang='es' class='" + (lang === "es" ? "on" : "") + "'>ES</button></div></div>";
    html += "<article class='invoice' id='invoiceSheet'><div class='letter'><div><p class='kicker'>Imperial Valley · Calipatria</p><h2>3N1 Permit Runner</h2><p class='muted'>Erica Sanchez · (442) 230-1823</p></div><div><b>" + kind + "</b><p class='muted'>" + today() + "</p></div></div>";
    html += "<p><b>" + t.billTo + "</b><br>" + esc(j.customer) + "<br>" + esc(j.address) + " · " + esc(j.city) + "<br>" + esc(j.phone || "") + "</p>";
    html += "<p><b>" + t.work + ":</b> " + esc(j.work || "Permit run") + "</p>";
    html += "<table><tr><th>Item</th><th class='num'>Amount</th></tr>";
    html += "<tr><td>" + t.cityFee + "</td><td class='num'>" + money(j.cityFee) + "</td></tr>";
    html += "<tr><td>" + t.runner + "</td><td class='num'>" + money(j.fee) + "</td></tr>";
    html += "<tr><td>" + t.addons + "</td><td class='num'>" + money(j.addons) + "</td></tr>";
    html += "<tr><td>" + t.rush + "</td><td class='num'>" + money(j.rushFee) + "</td></tr>";
    html += "<tr><td class='total'>" + t.total + "</td><td class='num total'>" + money(jobTotal(j)) + "</td></tr>";
    html += "<tr><td>" + t.deposit + "</td><td class='num'>" + money(j.deposit) + "</td></tr>";
    html += "<tr><td><b>" + t.balance + "</b></td><td class='num'><b>" + money(jobBalance(j)) + "</b></td></tr></table>";
    html += "<p>" + t.status + ": " + esc(payLabel(j, lang)) + "</p><p class='note'>" + t.note + "</p><p>" + t.thanks + "</p></article>";
    html += "<div class='no-print stack-actions'><button class='primary' id='copyQuote'>" + t.copy + "</button><button class='ghost' id='shareQuote'>" + t.share + "</button><button class='ghost' id='printQuote'>" + t.print + "</button>";
    html += "<h3 style='margin-top:16px'>" + t.pay + "</h3><div class='card'><b>Venmo</b><p>@Erica-Sanchez-245</p><img class='qr' src='venmo-qr.jpg' alt='Venmo QR code' /></div>";
    html += "<div class='card'><b>Cash App</b><p>$SanchezErica17</p><img class='qr' src='cashapp-qr.jpg' alt='Cash App QR code' /></div></div>";
    return html;
  }

  function renderPlan() {
    var kit = DRAW_KITS[state.drawKit] || DRAW_KITS.generic;
    var html = "<h2>Plan / site sketch</h2><p class='note'>Measure the room, sketch the planogram, then charge for the drawing.</p>";
    html += "<label>Work type kit</label><select id='planType'>" + WORK_TYPES.map(function (w) { return "<option value='" + w[0] + "'>" + w[1] + "</option>"; }).join("") + "</select>";
    html += "<label>Length, feet</label><input id='mLen' type='number' value='20' /><label>Width, feet</label><input id='mWid' type='number' value='12' />";
    html += "<button class='ghost' id='calcMeasure'>Measure</button><p id='measureOut' class='note'></p>";
    html += "<label>Sketch fee</label><select id='planFee'><option value='150'>Measured sketch, $150</option><option value='250'>Planogram with fixture layout, $250</option><option value='400'>Measured drawing for a permit packet, $400</option></select>";
    html += "<h3 id='drawKitTitle'>" + esc(kit.title) + "</h3><p class='note' id='drawKitHint'>" + esc(kit.hint) + "</p>";
    html += "<div class='toolbar' id='stampBar'></div>";
    html += "<canvas class='plan' id='planPad' width='700' height='420'></canvas>";
    html += "<div class='toolbar'><button class='ghost' id='undoPlan'>Undo</button><button class='ghost' id='clearPlan'>Clear sketch</button><button class='ghost' id='gridPlan'>Grid</button><button class='ghost' id='exportPlan'>Export PNG</button></div>";
    html += "<div id='drawChecklistBox'><label>Plan check</label><ul id='drawChecklist'></ul></div>";
    html += "<button class='primary' id='savePlanFee'>Add drawing fee to receipt</button>";
    return html;
  }

  function renderPay() {
    var html = "<h2>Pay</h2><div class='card'><h3>Venmo</h3><p>@Erica-Sanchez-245</p><img class='qr' src='venmo-qr.jpg' alt='Venmo QR code' /></div>";
    html += "<div class='card'><h3>Cash App</h3><p>$SanchezErica17</p><img class='qr' src='cashapp-qr.jpg' alt='Cash App QR code' /></div>";
    html += "<label>Job</label><select id='payJob'>" + jobOptions() + "</select><button class='ghost' id='fillJob'>Use this job</button>";
    html += "<label>Customer</label><input id='rCustomer' /><label>Phone</label><input id='rPhone' /><label>Address</label><input id='rAddress' /><label>Work</label><input id='rWork' value='Permit run' />";
    html += "<label>Your fee</label><input id='rFee' type='number' value='125' /><label>Paid by</label><select id='payMethod'><option>Cash</option><option>Venmo</option><option>Cash App</option><option>Zelle</option><option>Check</option><option>Unpaid</option></select>";
    html += "<button class='primary' id='makeReceipt'>Make receipt</button><label>Receipt</label><textarea id='receiptBox' readonly></textarea>";
    html += "<button class='ghost' id='copyReceipt'>Copy receipt</button><button class='ghost' id='sendReceipt'>Text receipt</button><button class='ghost' id='markPaid'>Mark job paid</button>";
    return html;
  }

  function jobOptions() {
    return jobs.length ? jobs.map(function (j, i) { return "<option value='" + i + "'>" + esc(j.customer) + " · " + esc(j.address) + "</option>"; }).join("") : "<option value=''>No jobs yet</option>";
  }

  function renderTools() {
    if (state.tool === "cities") return renderCities();
    if (state.tool === "scan") return renderScan();
    if (state.tool === "sign") return renderSign();
    if (state.tool === "help") return renderHelp();
    if (state.tool === "backup") return renderBackup();
    if (state.tool === "maps") return renderMaps();
    if (state.tool === "pay") return renderPay();
    return "<h2>Runner tools</h2><div class='card'><button class='ghost' data-tool='cities' style='width:100%;margin:6px 0'>City and agency directory</button>"
      + "<button class='ghost' data-tool='pay' style='width:100%;margin:6px 0'>Pay and receipts</button>"
      + "<button class='ghost' data-tool='scan' style='width:100%;margin:6px 0'>Scan paperwork</button>"
      + "<button class='ghost' data-tool='sign' style='width:100%;margin:6px 0'>Customer signature</button>"
      + "<button class='ghost' data-tool='maps' style='width:100%;margin:6px 0'>Maps and Google Earth</button>"
      + "<button class='ghost' data-tool='backup' style='width:100%;margin:6px 0'>Backup and restore</button>"
      + "<button class='ghost' data-tool='help' style='width:100%;margin:6px 0'>Help</button>"
      + "<a class='ghost btn' href='site.html' style='display:block;text-align:center;margin:6px 0;text-decoration:none'>Public work page</a></div>";
  }

  function renderCities() {
    var q = (state.citySearch || "").toLowerCase();
    var html = "<button class='ghost' data-tool='menu'>Back</button><h2>Imperial Valley directory</h2>";
    html += "<input id='citySearch' type='search' placeholder='Search city or agency' value='" + esc(state.citySearch || "") + "' />";
    html += "<p class='note'>Phones and addresses already in this app are shown as saved. Hours and any missing contact stay editable so you can confirm them yourself.</p>";
    Object.keys(CITIES).forEach(function (name) {
      if (q && name.toLowerCase().indexOf(q) === -1) return;
      var c = cityInfo(name);
      html += "<article class='agency'><h3>" + esc(name) + "</h3>";
      html += "<p>" + esc(c.where || "Address not confirmed — edit details") + " · " + esc(c.phone || "Phone not confirmed — edit details") + "</p>";
      html += "<p class='muted'>Hours: " + esc(c.hours || "Not confirmed — edit details") + "</p>";
      if (c.notes) html += "<p class='note'>" + esc(c.notes) + "</p>";
      html += (c.links || []).map(function (l) { return "<a class='ghost btn' target='_blank' rel='noopener' href='" + l[1] + "'>" + esc(l[0]) + "</a> "; }).join("");
      html += "<button class='ghost' data-edit-city='" + esc(name) + "'>Edit details</button></article>";
    });
    html += "<article class='card'><h3>Saved fee tables</h3><p class='note'>Brawley, Calexico, and Imperial County building fees auto-fill on Estimate when a confirmed amount exists. Food fees use the County Environmental Health schedule already stored in this app.</p></article>";
    return html;
  }

  function renderScan() {
    var i = state.scanJob || 0;
    var j = jobs[i];
    return "<button class='ghost' data-tool='menu'>Back</button><h2>Scan</h2><label>Job</label><select id='scanJob'>" + jobOptions() + "</select>"
      + "<label>Scan paperwork</label><input id='scanFile' type='file' accept='image/*' capture='environment' />"
      + "<p class='note'>Photos stay on this phone.</p><div id='scanList'>" + ((j && j.scans) || []).map(function (src) { return "<img class='scan' src='" + src + "' alt='Paperwork scan' />"; }).join("") + "</div>";
  }

  function renderSign() {
    var i = state.signJob || 0;
    var j = jobs[i];
    return "<button class='ghost' data-tool='menu'>Back</button><h2>Sign</h2><label>Job</label><select id='signJob'>" + jobOptions() + "</select>"
      + "<label>Customer signature</label><canvas class='pad' id='pad' width='700' height='280'></canvas>"
      + "<button class='ghost' id='clearSign'>Clear</button><button class='primary' id='saveSign'>Save signature</button>"
      + "<button class='ghost' id='stampForm'>Put signature on permit form</button><button class='ghost' id='downloadForm'>Download signed form</button>"
      + "<p class='note'>Scan the city form first. You still do not sign as the applicant.</p>"
      + ((j && (j.signedForm || j.signature)) ? "<img class='scan' src='" + (j.signedForm || j.signature) + "' alt='Signed permit form' />" : "");
  }

  function renderHelp() {
    return "<button class='ghost' data-tool='menu'>Back</button><h2>Help</h2><label>Ask</label><input id='ask' placeholder='What do I bring to El Centro?' /><button class='primary' id='askBtn'>Ask</button><div id='answer' class='card hidden'></div>"
      + "<button class='helpq ghost' data-q='What do I charge?' style='width:100%;margin-top:8px'>What do I charge?</button>"
      + "<button class='helpq ghost' data-q='What do I bring to Brawley?' style='width:100%;margin-top:8px'>What do I bring to Brawley?</button>"
      + "<button class='helpq ghost' data-q='Can I sign the permit?' style='width:100%;margin-top:8px'>Can I sign the permit?</button>"
      + "<button class='helpq ghost' data-q='How do I get paid?' style='width:100%;margin-top:8px'>How do I get paid?</button>";
  }

  function renderBackup() {
    return "<button class='ghost' data-tool='menu'>Back</button><h2>Backup and restore</h2>"
      + "<p class='note'>Jobs stay in the original key n3-runner-v1, with the same backup copy the last app used.</p>"
      + "<button class='primary' id='exportJson'>Export JSON backup</button>"
      + "<button class='ghost' id='exportCsv'>Export CSV summary</button>"
      + "<label>Restore JSON</label><input id='importFile' type='file' accept='application/json,.json' />";
  }

  function renderMaps() {
    return "<button class='ghost' data-tool='menu'>Back</button><h2>Maps</h2><label>Address</label><input id='earthAddress2' placeholder='Street, city' />"
      + "<button class='primary' id='openEarth'>Open Google Earth</button>"
      + "<button class='ghost' id='openGmaps'>Open Google Maps</button>"
      + "<button class='ghost' id='openCounty'>Open county zoning map</button>"
      + "<p class='note'><a href='map.html'>map.html</a> · <a href='county-map.html'>county-map.html</a> · <a href='earth.html'>earth.html</a> · <a href='gearth.html'>gearth.html</a></p>";
  }

  function render() {
    var main = document.getElementById("main");
    var view = state.view;
    navOn(view === "job" || view === "quote" ? (view === "quote" ? "quote" : "jobs") : view);
    if (view === "home") main.innerHTML = renderHome();
    else if (view === "jobs") main.innerHTML = renderJobs();
    else if (view === "estimate") main.innerHTML = renderEstimate();
    else if (view === "job") main.innerHTML = renderJob();
    else if (view === "quote") main.innerHTML = renderQuote();
    else if (view === "plan") main.innerHTML = renderPlan();
    else main.innerHTML = renderTools();
    bindView();
  }

  function currentJob() { return jobs[state.job]; }

  function bindView() {
    var search = document.getElementById("jobSearch");
    if (search) search.oninput = function () { state.search = search.value; render(); var s = document.getElementById("jobSearch"); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } };
    var sf = document.getElementById("stageFilter");
    if (sf) sf.onchange = function () { state.stage = sf.value; render(); };
    var cf = document.getElementById("cityFilter");
    if (cf) cf.onchange = function () { state.city = cf.value; render(); };
    var cs = document.getElementById("citySearch");
    if (cs) cs.oninput = function () { state.citySearch = cs.value; render(); var el = document.getElementById("citySearch"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };

    if (state.view === "estimate") bindEstimate();
    if (state.view === "job") bindJob();
    if (state.view === "quote") bindQuote();
    if (state.view === "plan") bindPlan();
    if (state.view === "tools") bindTools();
  }

  function bindEstimate() {
    var city = document.getElementById("eCity");
    var type = document.getElementById("eWorkType");
    var fee = document.getElementById("eCityFee");
    function refreshFee() {
      var v = autoCityFee(city.value, type.value);
      if (v !== undefined) { fee.value = v; feeAuto = true; }
      else if (feeAuto && state.edit == null) fee.value = "";
      document.getElementById("feeNote").textContent = feeNote(city.value, type.value);
    }
    fee.oninput = function () { feeAuto = false; };
    city.onchange = function () { feeAuto = true; refreshFee(); };
    type.onchange = function () { feeAuto = true; refreshFee(); };
    if (state.edit == null) refreshFee();
    else document.getElementById("feeNote").textContent = feeNote(city.value, type.value);
    document.getElementById("saveEstimate").onclick = function () {
      var customer = document.getElementById("eCustomer").value.trim();
      var address = document.getElementById("eAddress").value.trim();
      if (!customer || !address) { alert("Customer and address are required."); return; }
      var vals = {
        customer: customer,
        phone: document.getElementById("ePhone").value.trim(),
        address: address,
        city: city.value,
        work: document.getElementById("eWork").value.trim(),
        workType: type.value,
        fee: num(document.getElementById("eFee").value),
        cityFee: num(document.getElementById("eCityFee").value),
        addons: num(document.getElementById("eAddons").value),
        rushFee: num(document.getElementById("eRush").value),
        deposit: num(document.getElementById("eDeposit").value)
      };
      if (state.edit != null && jobs[state.edit]) {
        Object.keys(vals).forEach(function (k) { jobs[state.edit][k] = vals[k]; });
        jobs[state.edit].updatedAt = new Date().toISOString();
        state.job = state.edit;
        state.edit = null;
        save();
        setView("job", state.job);
      } else {
        vals.status = "estimate";
        vals.pipeline = "intake";
        vals.paid = false;
        vals.scans = [];
        vals.signature = "";
        jobs.unshift(migrateJob(vals));
        save();
        setView("jobs");
      }
    };
  }

  function bindJob() {
    var j = currentJob();
    if (!j) return;
    document.querySelectorAll("[data-field]").forEach(function (el) {
      el.onchange = function () {
        var k = el.dataset.field;
        j[k] = el.type === "number" ? num(el.value) : el.value;
        if (k === "paymentStatus") {
          j.paid = el.value === "Paid in Full";
          if (j.paid) { j.status = "paid"; j.pipeline = "finaled"; }
        }
        j.updatedAt = new Date().toISOString();
        save();
        render();
      };
    });
    document.querySelectorAll("[data-stage]").forEach(function (btn) {
      btn.onclick = function () {
        j.pipeline = btn.dataset.stage;
        j.status = oldFromPipeline(j.pipeline, j.paid);
        if (j.pipeline === "finaled") j.paid = true;
        save(); render();
      };
    });
    var addCorr = document.getElementById("addCorr");
    if (addCorr) addCorr.onclick = function () {
      var text = document.getElementById("corrText").value.trim();
      if (!text) return;
      j.corrections.push({ id: uid(), text: text, done: false });
      save(); render();
    };
    document.querySelectorAll("[data-corr]").forEach(function (box) {
      box.onchange = function () { j.corrections[Number(box.dataset.corr)].done = box.checked; save(); render(); };
    });
    document.querySelectorAll("[data-corr-edit]").forEach(function (btn) {
      btn.onclick = function () {
        var n = Number(btn.dataset.corrEdit);
        var next = prompt("Edit correction", j.corrections[n].text);
        if (next != null) { j.corrections[n].text = next; save(); render(); }
      };
    });
    var addIns = document.getElementById("addIns");
    if (addIns) addIns.onclick = function () {
      j.inspections.push({ id: uid(), type: document.getElementById("insType").value.trim() || "Inspection", date: document.getElementById("insDate").value, status: document.getElementById("insStatus").value, notes: document.getElementById("insNotes").value.trim() });
      save(); render();
    };
    document.querySelectorAll("[data-ins-del]").forEach(function (btn) {
      btn.onclick = function () { j.inspections.splice(Number(btn.dataset.insDel), 1); save(); render(); };
    });
    document.querySelectorAll("[data-doc]").forEach(function (box) {
      box.onchange = function () { j.docs[box.dataset.doc] = box.checked; save(); render(); };
    });
    document.querySelectorAll("[data-missing]").forEach(function (btn) {
      btn.onclick = function () { copyText(missingText(j, btn.dataset.missing)); };
    });
    document.querySelectorAll("[data-smslang]").forEach(function (btn) {
      btn.onclick = function () { state.smsLang = btn.dataset.smslang; render(); };
    });
    document.querySelectorAll("[data-sms]").forEach(function (btn) {
      btn.onclick = function () {
        var t = smsTemplates(j, state.smsLang || "en")[Number(btn.dataset.sms)];
        document.getElementById("smsBox").value = t[1];
      };
    });
    var copySms = document.getElementById("copySms");
    if (copySms) copySms.onclick = function () { copyText(document.getElementById("smsBox").value); };
    var shareSms = document.getElementById("shareSms");
    if (shareSms) shareSms.onclick = function () { shareText(document.getElementById("smsBox").value); };
    var addExp = document.getElementById("addExp");
    if (addExp) addExp.onclick = function () {
      j.expenses.push({ id: uid(), date: today(), miles: num(document.getElementById("exMiles").value), cityFees: num(document.getElementById("exCity").value), printing: num(document.getElementById("exPrint").value), notes: document.getElementById("exNotes").value.trim() });
      save(); render();
    };
    document.querySelectorAll("[data-exp-del]").forEach(function (btn) {
      btn.onclick = function () { j.expenses.splice(Number(btn.dataset.expDel), 1); save(); render(); };
    });
  }

  function bindQuote() {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.onclick = function () { state.quoteLang = btn.dataset.lang; render(); };
    });
    var j = currentJob();
    if (!j) return;
    var copy = document.getElementById("copyQuote");
    if (copy) copy.onclick = function () { copyText(quoteText(j, state.quoteLang)); };
    var share = document.getElementById("shareQuote");
    if (share) share.onclick = function () { shareText(quoteText(j, state.quoteLang)); };
    var print = document.getElementById("printQuote");
    if (print) print.onclick = function () {
      document.body.classList.add("print-invoice");
      window.print();
      setTimeout(function () { document.body.classList.remove("print-invoice"); }, 500);
    };
  }

  function bindPlan() {
    var type = document.getElementById("planType");
    type.onchange = function () { setDrawKit(type.value); };
    setDrawKit(type.value);
    document.getElementById("calcMeasure").onclick = drawRoom;
    document.getElementById("undoPlan").onclick = function () { state.drawOps.pop(); drawRoom(); };
    document.getElementById("clearPlan").onclick = function () { state.drawOps = []; drawRoom(); };
    document.getElementById("gridPlan").onclick = function () { state.planGrid = !state.planGrid; drawRoom(); };
    document.getElementById("exportPlan").onclick = function () {
      var a = document.createElement("a");
      a.href = document.getElementById("planPad").toDataURL("image/png");
      a.download = "3N1-plan.png";
      a.click();
    };
    document.getElementById("savePlanFee").onclick = function () {
      var fee = document.getElementById("planFee").value;
      state.tool = "pay";
      setView("tools");
      setTimeout(function () {
        var rFee = document.getElementById("rFee");
        var rWork = document.getElementById("rWork");
        if (rFee) rFee.value = fee;
        if (rWork) rWork.value = document.getElementById("planFee") ? "Drawing fee" : "Drawing fee";
        toast("Drawing fee ready on Pay");
      }, 0);
    };
    bindPlanCanvas();
  }

  function setDrawKit(type) {
    var key = DRAW_MAP[type] || "generic";
    if (key !== state.drawKit) { state.drawKit = key; state.drawOps = []; }
    var kit = DRAW_KITS[state.drawKit];
    var title = document.getElementById("drawKitTitle");
    if (title) title.textContent = kit.title;
    var hint = document.getElementById("drawKitHint");
    if (hint) hint.textContent = kit.hint;
    var bar = document.getElementById("stampBar");
    if (bar) {
      bar.innerHTML = "";
      kit.stamps.forEach(function (st) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "ghost stamp"; b.textContent = "+ " + st[1];
        b.onclick = function () { addStamp(st); };
        bar.appendChild(b);
      });
    }
    var cl = document.getElementById("drawChecklist");
    if (cl) {
      cl.innerHTML = "";
      kit.checklist.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; cl.appendChild(li); });
    }
    if (kit.fee && document.getElementById("planFee")) document.getElementById("planFee").value = kit.fee;
    drawRoom();
  }

  function stampSize(st) { return st[2] === "outline" ? [150, 70] : st[2] === "line" ? [100, 28] : [96, 44]; }
  function addStamp(st) {
    var n = state.drawOps.filter(function (o) { return o.t === "stamp"; }).length;
    var sz = stampSize(st);
    state.drawOps.push({ t: "stamp", k: st[0], label: st[1], shape: st[2], w: sz[0], h: sz[1], x: 60 + (n % 5) * 120, y: 60 + Math.floor(n / 5) % 5 * 56 });
    drawRoom();
  }

  function drawRoom() {
    var plan = document.getElementById("planPad");
    if (!plan) return;
    var pctx = plan.getContext("2d");
    var L = Number((document.getElementById("mLen") || {}).value) || 0;
    var W = Number((document.getElementById("mWid") || {}).value) || 0;
    var kit = DRAW_KITS[state.drawKit] || DRAW_KITS.generic;
    pctx.fillStyle = "#fff";
    pctx.fillRect(0, 0, plan.width, plan.height);
    if (state.planGrid) {
      pctx.strokeStyle = "#e6eef6"; pctx.lineWidth = 1;
      for (var x = 0; x < plan.width; x += 20) { pctx.beginPath(); pctx.moveTo(x, 0); pctx.lineTo(x, plan.height); pctx.stroke(); }
      for (var y = 0; y < plan.height; y += 20) { pctx.beginPath(); pctx.moveTo(0, y); pctx.lineTo(plan.width, y); pctx.stroke(); }
    }
    pctx.strokeStyle = "#1c2430"; pctx.lineWidth = 4; pctx.strokeRect(40, 40, 620, 300);
    pctx.font = "22px sans-serif"; pctx.fillStyle = "#1c2430";
    pctx.fillText(L + " ft", 300, 30); pctx.fillText(W + " ft", 8, 190);
    drawTemplate(pctx, kit.tpl);
    state.drawOps.forEach(function (o) {
      if (o.t === "stamp") { drawStamp(pctx, o); return; }
      pctx.save(); pctx.strokeStyle = "#1c2430"; pctx.lineWidth = 4; pctx.beginPath();
      o.pts.forEach(function (p, n) { if (n) pctx.lineTo(p.x, p.y); else pctx.moveTo(p.x, p.y); });
      pctx.stroke(); pctx.restore();
    });
    var out = document.getElementById("measureOut");
    if (out) out.textContent = L + " ft by " + W + " ft. Area " + Math.round(L * W) + " sq ft. Wall length " + Math.round(2 * (L + W)) + " ft.";
  }

  function drawTemplate(pctx, tpl) {
    pctx.save();
    pctx.strokeStyle = "#2f5d8c"; pctx.fillStyle = "#5d6672"; pctx.lineWidth = 2; pctx.font = "16px sans-serif";
    if (tpl === "lot") { pctx.setLineDash([10, 6]); pctx.strokeRect(40, 40, 620, 300); pctx.setLineDash([]); pctx.fillText("Property line", 300, 58); pctx.strokeRect(80, 80, 540, 220); }
    else if (tpl === "closet") { pctx.strokeRect(200, 40, 300, 300); }
    else if (tpl === "roof") { pctx.beginPath(); pctx.moveTo(60, 320); pctx.lineTo(60, 120); pctx.lineTo(350, 50); pctx.lineTo(640, 120); pctx.lineTo(640, 320); pctx.closePath(); pctx.stroke(); }
    else if (tpl === "truck") { pctx.strokeRect(120, 100, 460, 160); }
    else if (tpl === "booth") { pctx.strokeRect(150, 80, 400, 220); }
    pctx.restore();
  }

  function drawStamp(pctx, o) {
    pctx.save();
    pctx.lineWidth = 3; pctx.strokeStyle = "#2f5d8c"; pctx.fillStyle = "rgba(47,93,140,0.12)";
    if (o.shape === "circle") { pctx.beginPath(); pctx.arc(o.x + o.w / 2, o.y + o.h / 2, Math.min(o.w, o.h) / 2, 0, 6.2832); pctx.fill(); pctx.stroke(); }
    else if (o.shape === "line") { pctx.beginPath(); pctx.moveTo(o.x, o.y + o.h / 2); pctx.lineTo(o.x + o.w, o.y + o.h / 2); pctx.stroke(); }
    else if (o.shape === "outline") { pctx.setLineDash([8, 6]); pctx.strokeRect(o.x, o.y, o.w, o.h); }
    else { pctx.fillRect(o.x, o.y, o.w, o.h); pctx.strokeRect(o.x, o.y, o.w, o.h); }
    pctx.setLineDash([]);
    pctx.fillStyle = "#1c2430"; pctx.font = "14px sans-serif";
    pctx.fillText(o.label, o.x + 2, o.shape === "line" ? o.y + o.h / 2 - 6 : o.y + o.h / 2 + 5);
    pctx.restore();
  }

  function bindPlanCanvas() {
    var plan = document.getElementById("planPad");
    if (!plan) return;
    var planning = false, dragOp = null, dragDX = 0, dragDY = 0, curStroke = null;
    function planPos(e) {
      var r = plan.getBoundingClientRect();
      var t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - r.left) * (plan.width / (r.width || plan.width)), y: (t.clientY - r.top) * (plan.height / (r.height || plan.height)) };
    }
    function stampAt(p) {
      for (var n = state.drawOps.length - 1; n >= 0; n--) {
        var o = state.drawOps[n];
        if (o.t === "stamp" && p.x >= o.x && p.x <= o.x + o.w && p.y >= o.y - 8 && p.y <= o.y + o.h + 8) return o;
      }
      return null;
    }
    plan.onpointerdown = function (e) {
      plan.setPointerCapture(e.pointerId);
      var p = planPos(e), hit = stampAt(p);
      if (hit) { dragOp = hit; dragDX = p.x - hit.x; dragDY = p.y - hit.y; return; }
      planning = true; curStroke = { t: "stroke", pts: [p] }; state.drawOps.push(curStroke);
    };
    plan.onpointermove = function (e) {
      var p = planPos(e);
      if (dragOp) { dragOp.x = p.x - dragDX; dragOp.y = p.y - dragDY; drawRoom(); return; }
      if (!planning) return;
      curStroke.pts.push(p); drawRoom();
    };
    function planUp() { planning = false; dragOp = null; if (curStroke && curStroke.pts.length < 2) state.drawOps.pop(); curStroke = null; }
    plan.onpointerup = planUp;
    plan.onpointerleave = planUp;
  }

  function bindTools() {
    var scanJob = document.getElementById("scanJob");
    if (scanJob) {
      scanJob.value = String(state.scanJob || 0);
      scanJob.onchange = function () { state.scanJob = Number(scanJob.value) || 0; render(); };
    }
    var scanFile = document.getElementById("scanFile");
    if (scanFile) scanFile.onchange = function (ev) {
      var i = Number((document.getElementById("scanJob") || {}).value);
      var file = ev.target.files && ev.target.files[0];
      if (!jobs[i] || !file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var c = document.createElement("canvas");
          var scale = Math.min(1, 900 / img.width);
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          jobs[i].scans = jobs[i].scans || [];
          jobs[i].scans.push(c.toDataURL("image/jpeg", 0.6));
          save(); render();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    bindSign();
    bindPay();
    bindHelp();
    bindBackup();
    bindMaps();
    document.querySelectorAll("[data-edit-city]").forEach(function (btn) {
      btn.onclick = function () {
        var name = btn.dataset.editCity;
        var c = cityInfo(name);
        var where = prompt("Address / counter for " + name, c.where || "");
        if (where == null) return;
        var phone = prompt("Phone for " + name, c.phone || "");
        if (phone == null) return;
        var hours = prompt("Hours for " + name, c.hours || "");
        if (hours == null) return;
        var notes = prompt("Notes for " + name, c.notes || "");
        if (notes == null) return;
        settings.cities[name] = { where: where, phone: phone, hours: hours, notes: notes };
        save(); render();
      };
    });
  }

  function bindSign() {
    var pad = document.getElementById("pad");
    if (!pad) return;
    var signJob = document.getElementById("signJob");
    signJob.value = String(state.signJob || 0);
    signJob.onchange = function () { state.signJob = Number(signJob.value) || 0; render(); };
    var ctx = pad.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, pad.width, pad.height);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 3;
    var drawing = false;
    function pos(e) { var r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) * (pad.width / r.width), y: (e.clientY - r.top) * (pad.height / r.height) }; }
    pad.onpointerdown = function (e) { drawing = true; var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    pad.onpointermove = function (e) { if (!drawing) return; var p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    pad.onpointerup = function () { drawing = false; };
    document.getElementById("clearSign").onclick = function () { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, pad.width, pad.height); };
    document.getElementById("saveSign").onclick = function () {
      var i = Number(signJob.value);
      if (!jobs[i]) return;
      jobs[i].signature = pad.toDataURL("image/png");
      save(); toast("Signature saved");
    };
    document.getElementById("stampForm").onclick = function () {
      var i = Number(signJob.value);
      if (!jobs[i]) return;
      var scan = (jobs[i].scans || [])[0];
      if (!scan) { alert("Scan the permit form first."); return; }
      jobs[i].signature = pad.toDataURL("image/png");
      var form = new Image();
      form.onload = function () {
        var sig = new Image();
        sig.onload = function () {
          var c = document.createElement("canvas");
          c.width = form.width; c.height = form.height;
          var g = c.getContext("2d");
          g.drawImage(form, 0, 0);
          var w = Math.round(form.width * 0.42);
          var h = Math.round(w * (sig.height / sig.width));
          g.drawImage(sig, form.width - w - 24, form.height - h - 24, w, h);
          jobs[i].signedForm = c.toDataURL("image/jpeg", 0.8);
          save(); render();
        };
        sig.src = jobs[i].signature;
      };
      form.src = scan;
    };
    document.getElementById("downloadForm").onclick = function () {
      var i = Number(signJob.value);
      if (!jobs[i] || !jobs[i].signedForm) { alert("Put the signature on the form first."); return; }
      var a = document.createElement("a");
      a.href = jobs[i].signedForm; a.download = "3N1-signed-permit.jpg"; a.click();
    };
  }

  function currentReceipt() {
    return "3N1 PERMIT RUNNER RECEIPT\nDate: " + new Date().toLocaleString() + "\nCustomer: " + document.getElementById("rCustomer").value + "\nPhone: " + document.getElementById("rPhone").value + "\nAddress: " + document.getElementById("rAddress").value + "\nWork: " + (document.getElementById("rWork").value || "Permit run") + "\nService fee: " + money(document.getElementById("rFee").value) + "\nPaid by: " + document.getElementById("payMethod").value + "\nVenmo: @Erica-Sanchez-245\nCash App: $SanchezErica17\nCity fee is separate and paid in the applicant name.\nThank you. Erica, (442) 230-1823";
  }

  function bindPay() {
    if (!document.getElementById("makeReceipt")) return;
    document.getElementById("fillJob").onclick = function () {
      var i = document.getElementById("payJob").value;
      if (!jobs[i]) { alert("No saved job yet. Type the receipt below."); return; }
      document.getElementById("rCustomer").value = jobs[i].customer || "";
      document.getElementById("rPhone").value = jobs[i].phone || "";
      document.getElementById("rAddress").value = jobs[i].address || "";
      document.getElementById("rWork").value = jobs[i].work || "";
      document.getElementById("rFee").value = jobs[i].fee || 0;
    };
    document.getElementById("makeReceipt").onclick = function () {
      if (!document.getElementById("rCustomer").value.trim()) { alert("Type the customer name first."); return; }
      document.getElementById("receiptBox").value = currentReceipt();
    };
    document.getElementById("copyReceipt").onclick = function () {
      var box = document.getElementById("receiptBox");
      if (!box.value) box.value = currentReceipt();
      copyText(box.value);
    };
    document.getElementById("sendReceipt").onclick = function () {
      var box = document.getElementById("receiptBox");
      if (!box.value) box.value = currentReceipt();
      var number = document.getElementById("rPhone").value.replace(/[^\d]/g, "");
      window.location.href = "sms:" + (number || "") + "&body=" + encodeURIComponent(box.value);
    };
    document.getElementById("markPaid").onclick = function () {
      var i = document.getElementById("payJob").value;
      if (!jobs[i]) { alert("No saved job to mark paid."); return; }
      jobs[i].paid = true; jobs[i].status = "paid"; jobs[i].pipeline = "finaled"; jobs[i].paymentStatus = "Paid in Full"; jobs[i].payMethod = document.getElementById("payMethod").value;
      save(); toast("Marked paid");
    };
  }

  function answer(q) {
    q = (q || "").toLowerCase();
    var text = "Simple run is $125. Corrections trip is $75. County portal help is $150. Collect your fee before you drive. City fees are paid in their name.";
    Object.keys(CITIES).forEach(function (name) {
      if (q.indexOf(name.toLowerCase()) !== -1) {
        var c = cityInfo(name);
        text = name + " counter: " + (c.where || "address not confirmed") + ", " + (c.phone || "phone not confirmed") + ". Open the city link in Cities before you leave.";
      }
    });
    if (q.indexOf("sign") !== -1) text = "Do not sign the city application. The contractor or owner is the permit holder. The signature pad is only their approval for you to deliver the packet.";
    if (q.indexOf("pay") !== -1 || q.indexOf("zelle") !== -1 || q.indexOf("venmo") !== -1) text = "Cash, Zelle, Venmo, Cash App, or check. Zelle to (442) 230-1823. Venmo @Erica-Sanchez-245. Cash App $SanchezErica17. Never store their card number in this app.";
    if (q.indexOf("scan") !== -1) text = "Open Tools, then Scan, pick the job, and use the camera on the application, plans, and receipt.";
    var box = document.getElementById("answer");
    box.classList.remove("hidden");
    box.innerHTML = "<h3>Help</h3><p>" + esc(text) + "</p>";
  }

  function bindHelp() {
    var askBtn = document.getElementById("askBtn");
    if (!askBtn) return;
    askBtn.onclick = function () { answer(document.getElementById("ask").value); };
    document.querySelectorAll(".helpq").forEach(function (b) { b.onclick = function () { answer(b.dataset.q); }; });
  }

  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    a.download = name; a.click();
  }

  function bindBackup() {
    var exp = document.getElementById("exportJson");
    if (!exp) return;
    exp.onclick = function () {
      download("3n1-permit-runner-backup.json", JSON.stringify({ key: KEY, jobs: jobs, settings: settings, exportedAt: new Date().toISOString() }, null, 2), "application/json");
    };
    document.getElementById("exportCsv").onclick = function () {
      var rows = [["customer", "phone", "address", "city", "work", "workType", "fee", "cityFee", "addons", "rushFee", "deposit", "total", "balance", "status", "pipeline", "paymentStatus", "permitNumber", "apn", "followUpDate", "miles", "expenses"]];
      jobs.forEach(function (j) {
        rows.push([j.customer, j.phone, j.address, j.city, j.work, j.workType, j.fee, j.cityFee, j.addons, j.rushFee, j.deposit, jobTotal(j), jobBalance(j), j.status, j.pipeline, payStatusOf(j), j.permitNumber || "", j.apn || "", j.followUpDate || "", milesTotal(j), expenseTotal(j)].map(csvCell).join(","));
      });
      download("3n1-permit-runner-jobs.csv", rows.map(function (r) { return Array.isArray(r) ? r.map(csvCell).join(",") : r; }).join("\n"), "text/csv");
    };
    document.getElementById("importFile").onchange = function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var list = Array.isArray(data) ? data : data.jobs;
          if (!Array.isArray(list)) throw new Error("bad");
          if (!confirm("Restore " + list.length + " jobs from this backup? Current jobs on this phone will be replaced.")) return;
          jobs = list.map(migrateJob).filter(Boolean);
          if (data.settings) settings = data.settings;
          save(); toast("Backup restored"); setView("home");
        } catch (e) { alert("That file is not a 3N1 backup."); }
      };
      reader.readAsText(file);
    };
  }
  function csvCell(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }

  function bindMaps() {
    function addr() {
      var typed = document.getElementById("earthAddress2");
      return (typed && typed.value.trim()) || (jobs[0] && jobs[0].address) || "Calipatria, California";
    }
    var earth = document.getElementById("openEarth");
    if (!earth) return;
    earth.onclick = function () { window.open("https://earth.google.com/web/search/" + encodeURIComponent(addr()), "_blank"); };
    document.getElementById("openGmaps").onclick = function () { window.open("https://maps.google.com/?q=" + encodeURIComponent(addr()), "_blank"); };
    document.getElementById("openCounty").onclick = function () { window.open("https://www.arcgis.com/apps/webappviewer/index.html?id=19214b2467784942a0cd8c8801dbaaa0", "_blank"); };
  }

  function copyText(text) {
    if (!text) { toast("Nothing to copy yet"); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Copied"); }).catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Copied"); } catch (e) { toast("Select and copy the text"); }
    document.body.removeChild(ta);
  }
  function shareText(text) {
    if (!text) { toast("Nothing to share yet"); return; }
    if (navigator.share) navigator.share({ title: "3N1 Permit Runner", text: text }).catch(function () {});
    else copyText(text);
  }

  function onClick(e) {
    var t = e.target.closest("[data-go],[data-open],[data-quote],[data-edit],[data-del],[data-advance],[data-tool],[data-filter-stage],[data-view]");
    if (!t) return;
    if (t.dataset.view) { state.tool = "menu"; setView(t.dataset.view); return; }
    if (t.dataset.go) {
      if (t.dataset.go === "job") setView("job", state.job);
      else setView(t.dataset.go);
      return;
    }
    if (t.dataset.open != null) { setView("job", Number(t.dataset.open)); return; }
    if (t.dataset.quote != null) { state.job = Number(t.dataset.quote); setView("quote", state.job); return; }
    if (t.dataset.edit != null) { state.edit = Number(t.dataset.edit); setView("estimate"); return; }
    if (t.dataset.del != null) {
      var i = Number(t.dataset.del);
      if (!jobs[i]) return;
      if (!confirm("Delete " + jobs[i].customer + " and everything saved for this job? This can't be undone.")) return;
      jobs.splice(i, 1); save(); setView("jobs"); return;
    }
    if (t.dataset.advance != null) {
      var j = jobs[Number(t.dataset.advance)];
      if (!j) return;
      var n = PIPELINE.findIndex(function (p) { return p.id === j.pipeline; });
      if (n < PIPELINE.length - 1) j.pipeline = PIPELINE[n + 1].id;
      j.status = oldFromPipeline(j.pipeline, j.paid);
      if (j.pipeline === "finaled") { j.paid = true; j.paymentStatus = "Paid in Full"; }
      save(); render(); return;
    }
    if (t.dataset.tool) { state.tool = t.dataset.tool; render(); return; }
    if (t.dataset.filterStage) { state.stage = t.dataset.filterStage; setView("jobs"); }
  }

  function boot() {
    load();
    if (!readStore(KEY) && !storageOK) setTimeout(function () { alert("This browser is blocking saving. Open the app in Safari or Chrome, not private mode."); }, 500);
    var start = document.body.dataset.start || "home";
    if (start === "pay") { state.view = "tools"; state.tool = "pay"; }
    else if (start === "quote") state.view = "quote";
    else state.view = start;
    document.getElementById("app").innerHTML = ""
      + "<div class='app-shell'>"
      + "<header class='topbar'><div class='brand'><div class='mark'>3N1</div><div><p class='kicker'>Imperial Valley · Calipatria</p><h1>Permit Runner Pro</h1><p class='sub'>Track the job, price it on site, file the packet, get paid.</p></div></div></header>"
      + "<main id='main'></main></div>"
      + "<nav class='nav'>"
      + "<button data-view='home'>Home</button><button data-view='jobs'>Jobs</button><button data-view='estimate'>Estimate</button><button data-view='plan'>Plan</button><button data-view='tools'>Tools</button>"
      + "</nav><div class='toast' id='toast'></div>";
    document.getElementById("app").addEventListener("click", onClick);
    document.querySelector(".nav").addEventListener("click", onClick);
    render();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
