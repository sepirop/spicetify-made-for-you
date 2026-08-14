import "./styles.css";

const MADE_FOR_YOU_URI = "spotify:genre:0JQ5DAt0tbjZptfcdMSKl3";
const MADE_FOR_YOU_PATH = "/genre/0JQ5DAt0tbjZptfcdMSKl3";

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
  <path d="M12 2L14.4 7.6L20 10L14.4 12.4L12 18L9.6 12.4L4 10L9.6 7.6L12 2Z" />
  <path d="M19 15L20.2 17.8L23 19L20.2 20.2L19 23L17.8 20.2L15 19L17.8 17.8L19 15Z" opacity="0.85" />
  <path d="M5 16L6 18.3L8.3 19.3L6 20.3L5 22.6L4 20.3L1.7 19.3L4 18.3L5 16Z" opacity="0.75" />
</svg>`;

/**
 * Checks if the current page is "Made For You"
 */
function isCurrentPageMadeForYou(): boolean {
  const currentPath =
    Spicetify.Platform?.History?.location?.pathname ||
    window.location.pathname ||
    "";
  return currentPath.includes("0JQ5DAt0tbjZptfcdMSKl3");
}

/**
 * Navigates to "Made For You" or returns to Home if already on that page
 */
function handleNavigationToggle() {
  const isOnMadeForYou = isCurrentPageMadeForYou();
  const targetPath = isOnMadeForYou ? "/" : MADE_FOR_YOU_PATH;

  try {
    const history = Spicetify.Platform?.History;
    if (history?.push) {
      try {
        history.push({ pathname: targetPath });
        return;
      } catch {
        history.push(targetPath);
        return;
      }
    }
  } catch (err) {
    console.warn("[MadeForYou] History navigation failed, falling back to direct URI:", err);
  }

  // Direct fallback
  if (isOnMadeForYou) {
    window.location.href = "spotify:app:home";
  } else {
    window.location.href = MADE_FOR_YOU_URI;
  }
}

/**
 * Searches for the Marketplace button in the Topbar
 */
function findMarketplaceButton(excludeElement?: HTMLElement): HTMLElement | null {
  const selectors = [
    'button[aria-label*="Marketplace" i]',
    'button[title*="Marketplace" i]',
    'button[data-testid="marketplace-button"]',
    '.marketplace-button',
    'button[aria-label*="marketplace" i]',
    'button[aria-label*="tienda" i]'
  ];

  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el && el !== excludeElement) {
      return el;
    }
  }

  // Search across topbar button containers
  const topbarButtons = document.querySelectorAll<HTMLElement>(
    '.main-topBar-topbarContent button, .main-topBar-container button, header button, .Root__top-bar button'
  );

  for (const btn of topbarButtons) {
    if (btn === excludeElement) continue;
    const label = (
      btn.getAttribute("aria-label") ||
      btn.getAttribute("title") ||
      btn.textContent ||
      ""
    ).toLowerCase();

    if (label.includes("marketplace")) {
      return btn;
    }
  }

  return null;
}

let isRepositioning = false;

/**
 * Positions the element immediately to the left of the Marketplace button
 */
function positionToLeftOfMarketplace(myButtonEl: HTMLElement) {
  if (isRepositioning || !myButtonEl) return;

  const marketplaceBtn = findMarketplaceButton(myButtonEl);
  if (marketplaceBtn && marketplaceBtn.parentElement) {
    // Only move if it is not already positioned right before the Marketplace button
    if (
      marketplaceBtn.parentElement !== myButtonEl.parentElement ||
      marketplaceBtn.previousElementSibling !== myButtonEl
    ) {
      try {
        isRepositioning = true;
        marketplaceBtn.parentElement.insertBefore(myButtonEl, marketplaceBtn);
      } finally {
        setTimeout(() => {
          isRepositioning = false;
        }, 50);
      }
    }
  }
}

async function main() {
  // Wait for Spicetify to be fully initialized
  while (!Spicetify?.Topbar || !Spicetify?.Platform?.History) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  // Create Topbar button using Spicetify API
  const button = new Spicetify.Topbar.Button(
    "Made For You",
    ICON_SVG,
    () => {
      handleNavigationToggle();
    },
    false,
    false
  );

  const btnElement = button.element;
  if (btnElement) {
    btnElement.classList.add("made-for-you-btn");
    btnElement.setAttribute("data-testid", "made-for-you-button");
    btnElement.setAttribute("aria-label", "Made For You");
  }

  // Update active state smoothly without intrusive backgrounds
  const updateActiveState = () => {
    if (!btnElement) return;
    const isMadeForYou = isCurrentPageMadeForYou();

    if (isMadeForYou) {
      btnElement.classList.add("is-active");
      if (button.tippy?.setContent) {
        button.tippy.setContent("Made For You (Click to go Home)");
      }
    } else {
      btnElement.classList.remove("is-active");
      if (button.tippy?.setContent) {
        button.tippy.setContent("Made For You");
      }
    }
  };

  if (btnElement) {
    positionToLeftOfMarketplace(btnElement);
    updateActiveState();

    // Check at staggered intervals in case Marketplace mounts with a delay
    const checkIntervals = [150, 400, 1000, 2500];
    checkIntervals.forEach((ms) => {
      setTimeout(() => {
        positionToLeftOfMarketplace(btnElement);
        updateActiveState();
      }, ms);
    });

    // Observer with loop protection to maintain position without causing layout jitter
    const observer = new MutationObserver(() => {
      if (!isRepositioning) {
        positionToLeftOfMarketplace(btnElement);
      }
    });

    const targetContainer =
      document.querySelector(".main-topBar-container") ||
      document.querySelector("header") ||
      document.body;

    observer.observe(targetContainer, {
      childList: true,
      subtree: true,
    });
  }

  // Listen for route changes to update active state and position
  if (Spicetify.Platform?.History?.listen) {
    Spicetify.Platform.History.listen(() => {
      updateActiveState();
      if (btnElement) positionToLeftOfMarketplace(btnElement);
    });
  }

  if (Spicetify.Player?.addEventListener) {
    Spicetify.Player.addEventListener("appchange", () => {
      updateActiveState();
      if (btnElement) positionToLeftOfMarketplace(btnElement);
    });
  }

  // Keyboard shortcut: Alt + M toggles between Made For You and Home
  try {
    Spicetify.Keyboard?.registerShortcut?.({ key: "M", alt: true }, () => {
      handleNavigationToggle();
    });
  } catch (e) {
    console.debug("[MadeForYou] Keyboard shortcut registration skipped:", e);
  }
}

export default main;
