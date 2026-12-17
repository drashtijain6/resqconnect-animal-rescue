export const getVeterinaryFirstAid = (species = "", category = "", description = "") => {
  const spec = (species || "").toLowerCase().trim();
  const cat = (category || "").toLowerCase().trim();
  const desc = (description || "").toLowerCase().trim();

  // 1. Birds Case
  if (cat === "bird" || spec.includes("bird") || spec.includes("pigeon") || spec.includes("crow") || spec.includes("parrot") || spec.includes("sparrow") || spec.includes("eagle")) {
    if (desc.includes("bleed") || desc.includes("blood") || desc.includes("wound") || desc.includes("cut")) {
      return {
        title: "🐦 Bird Bleeding Control & Shock Stabilization",
        urgency: "CRITICAL",
        steps: [
          "Gently wrap the bird in a clean, soft towel to secure the wings and prevent thrashing.",
          "Apply light, direct pressure to the bleeding area using sterile gauze or clean cotton for 2 minutes. Do NOT rub.",
          "Place the bird in a dark, quiet, well-ventilated cardboard box lined with soft paper towels.",
          "Keep the container in a warm room (avoid drafty areas or air conditioners) as injured birds drop body temperature rapidly.",
          "DO NOT attempt to force-feed water or food to a stressed bird, as it can easily enter the windpipe (asphyxiation)."
        ],
        warning: "Never apply heavy tourniquets or powder styptics on deep body wounds of small birds."
      };
    }
    if (desc.includes("wing") || desc.includes("fracture") || desc.includes("broken") || desc.includes("leg")) {
      return {
        title: "🐦 Bird Fracture & Broken Wing Protocol",
        urgency: "HIGH",
        steps: [
          "Restrict movement immediately. Confine the bird in a small, dark cardboard box to prevent further bone or muscle damage.",
          "Do NOT attempt to set the bone, splint, or wrap the wing yourself. This should only be done by a veterinary specialist.",
          "Handle the bird as little as possible. Keep hands away from the injured limb to prevent shock.",
          "Provide a quiet environment away from pets, children, and loud noises to reduce its heart rate.",
          "Ensure the box is ventilated and keep the room warm. Transport immediately to an avian vet or shelter."
        ],
        warning: "Stressed birds can die from cardiac arrest if handled excessively during a fracture."
      };
    }
    if (desc.includes("string") || desc.includes("kite") || desc.includes("thread") || desc.includes("entangle") || desc.includes("manjha")) {
      return {
        title: "🐦 Kite String / Manjha Entanglement Care",
        urgency: "HIGH",
        steps: [
          "Restrain the bird using a clean towel. Do NOT pull or yank the string if it is deeply embedded in the flesh.",
          "If the string is loose, carefully snip the excess with scissors, but do NOT remove knots that are cutting into the skin to avoid triggering major bleeding.",
          "Keep the bird warm and quiet in a darkened container to prevent further panic and stress.",
          "Do not try to force water; the bird is likely in shock and cannot swallow safely.",
          "Await volunteer arrival or transport directly for surgical string removal."
        ],
        warning: "Improper removal of embedded string can sever blood vessels or nerves in the wings."
      };
    }
    // Default Bird
    return {
      title: "🐦 General Avian Emergency Protocol",
      urgency: "MEDIUM",
      steps: [
        "Find a small cardboard box, punch small ventilation holes in the lid, and line the bottom with paper towels.",
        "Gently drop a light towel over the bird and transfer it into the box. Close the lid immediately.",
        "Keep the box in a warm, quiet, dark, and safe place away from predators (cats, dogs).",
        "Avoid peeking into the box or checking on the bird constantly, as this triggers severe stress.",
        "Do not offer water or food. Stressed birds are prone to drowning or choking."
      ],
      warning: "Avian metabolism is very high; keeping the bird warm and quiet is key to its survival."
    };
  }

  // 2. Stray Animals (Dogs, Cats, Puppies, Kittens)
  if (cat === "animal" || cat === "injury" || cat === "medical" || spec.includes("dog") || spec.includes("cat") || spec.includes("puppy") || spec.includes("kitten")) {
    if (desc.includes("bleed") || desc.includes("blood") || desc.includes("wound") || desc.includes("cut") || desc.includes("hit") || desc.includes("accident") || desc.includes("vehicle")) {
      return {
        title: "🐶 Stray Animal Bleeding & Accident Trauma Care",
        urgency: "CRITICAL",
        steps: [
          "Approach with extreme caution. Pain can make even friendly stray dogs or cats bite defensively. Secure a muzzle or soft cloth around the mouth if needed.",
          "Apply firm, direct pressure on the bleeding wound with a clean cloth, towel, or sterile gauze. Maintain pressure for at least 3 minutes without lifting.",
          "If the animal is unable to walk, gently slide them onto a flat, rigid surface (like thick cardboard or a blanket) to serve as a flat stretcher.",
          "Keep the animal's head level or slightly elevated to prevent breathing issues.",
          "Keep the animal warm by wrapping it lightly in a dry blanket or towel to prevent hypothermia due to shock."
        ],
        warning: "Never muzzle an animal that is vomiting, having seizures, or struggling to breathe."
      };
    }
    if (desc.includes("dehydrate") || desc.includes("heat") || desc.includes("sun") || desc.includes("exhaustion")) {
      return {
        title: "🐶 Dehydration & Heat Stroke Recovery Steps",
        urgency: "HIGH",
        steps: [
          "Immediately move the animal into a cool, shaded area with a fan or natural breeze.",
          "Drape cool, damp towels over its head, neck, armpits, and groin. Do NOT use ice or freezing water, as it causes dangerous thermal shock.",
          "Wipe water onto the paw pads, nose, and tongue to speed up evaporative cooling.",
          "Offer fresh, cool water nearby, but do NOT force water down the animal's throat if it is semi-conscious.",
          "Monitor breathing and wait for body temperature to normalize."
        ],
        warning: "Using ice-cold water constricts peripheral blood vessels, trapping heat inside the core organs."
      };
    }
    if (desc.includes("fracture") || desc.includes("broken") || desc.includes("leg") || desc.includes("limp")) {
      return {
        title: "🐶 Animal Limb Fracture & Restraint",
        urgency: "HIGH",
        steps: [
          "Minimize the animal's movement. Keep them lying down to avoid weight-bearing on the fractured bone.",
          "Do NOT attempt to align the bone or apply splints/bandages yourself; this causes intense pain and can turn a closed fracture into an open, infected wound.",
          "If the animal needs to be moved, transport on a rigid stretcher (e.g., wooden board or flat cardboard sheet).",
          "Wrap a blanket loosely around the body to keep the animal warm and quiet.",
          "Comfort the animal from a safe distance to prevent panic-induced thrashing."
        ],
        warning: "Open fractures carry a high risk of bone infection. Keep the area clean and do not touch it."
      };
    }
    // Default Animal
    return {
      title: "🐶 Stray Animal Emergency First Aid",
      urgency: "MEDIUM",
      steps: [
        "Assess safety first. If the animal seems aggressive or highly panicked, maintain a safe distance and monitor it from afar.",
        "Provide a quiet, safe perimeter. Keep other animals, pedestrians, and traffic away from the spot.",
        "If the animal is calm, offer fresh water in a shallow bowl, but do not force feeding.",
        "If there are minor scratches, gently flush with clean water to remove dirt. Do not apply human antiseptics.",
        "Keep the animal sheltered from direct sunlight or rain while waiting for volunteer dispatch."
      ],
      warning: "Always prioritize personal safety. If the animal is snapping, wait for trained professionals."
    };
  }

  // 3. Large Animals (Cows, Buffaloes, Horses)
  if (spec.includes("cow") || spec.includes("calf") || spec.includes("bull") || spec.includes("buffalo") || spec.includes("horse")) {
    return {
      title: "🐮 Large Animal Trauma & Traffic Safety Protocol",
      urgency: "HIGH",
      steps: [
        "Prioritize safety. Panicking large animals can charge or kick. Never stand directly behind a horse or cow.",
        "If the animal is on the road, place reflective markers, cones, or turn on vehicle hazard lights to warn oncoming traffic.",
        "Reduce environmental stressors: ask crowds to disperse and avoid loud honking or noise.",
        "If the animal is recumbent (lying down) and bleeding, and it is safe, press a large clean bedsheet firmly on the wound.",
        "Do not offer water if the animal is unresponsive or unable to lift its head."
      ],
      warning: "Large animals can weigh up to 500kg. Do not attempt to lift or force a fallen cow to stand up."
    };
  }

  // 4. General fallback
  return {
    title: "🐾 Standard Animal First-Aid & Stabilization Guidelines",
    urgency: "MEDIUM",
    steps: [
      "Observe the animal first. Check if it is breathing, conscious, bleeding, or showing signs of limb fractures.",
      "Ensure personal safety. Approach slowly, speak softly, and avoid sudden movements that could startle the animal.",
      "If the animal is bleeding, apply direct pressure with a clean cloth or sterile gauze. Do not remove the cloth if it gets soaked; add another layer on top.",
      "Place smaller animals in a warm, dark, ventilated container. Keep large animals sheltered in a quiet perimeter.",
      "Never attempt to feed food or force water to an unconscious or severely traumatized animal."
    ],
    warning: "First aid is only meant to stabilize the animal. Professional veterinary care must be administered as soon as possible."
  };
};
