import { create } from "zustand";
import { persist } from "zustand/middleware";

const useFamilyFundStore = create(
  persist(
    (set, get) => ({
      // Auth / organizer
      organizer: null, // { name, email, password, familyName, phone }

      // Campaign
      campaign: null,

      // Last issued eGift card (for FamilyEGiftCard page)
      lastEGiftCard: null, // { childId, childName, familyName, code, amount, date }

      createFamilyFund: (payload) => {
        const { name, email, password, familyName, children, message, phone } = payload;
        const colors = ["#00B94A", "#F44336", "#FF9800", "#2196F3", "#9C27B0", "#00BCD4"];
        const campaignChildren = (children || [])
          .filter((c) => c.firstName?.trim())
          .map((c, i) => ({
            id: `child-${Date.now()}-${i}`,
            firstName: c.firstName.trim(),
            grade: c.grade || "",
            balance: 0,
            color: colors[i % colors.length],
          }));

        set({
          organizer: {
            name,
            email,
            password,
            familyName,
            phone: phone || "",
          },
          campaign: {
            name: familyName ? `${familyName} BookFund` : "Family BookFund",
            message: message || "",
            status: "Active",
            shareUrl: `bookfund.com/${(familyName || "family").toLowerCase().replace(/\s+/g, "")}`,
            children: campaignChildren,
            donations: [],
            transactions: [],
            totalRaised: 0,
            totalDonors: 0,
          },
          lastEGiftCard: null,
        });
      },

      updateOrganizer: (updates) => {
        const current = get().organizer;
        if (!current) return;
        const next = { ...current, ...updates };
        set({ organizer: next });

        // Keep campaign name in sync if family name changes
        const campaign = get().campaign;
        if (campaign && updates.familyName) {
          set({
            campaign: {
              ...campaign,
              name: `${updates.familyName} BookFund`,
              shareUrl: `bookfund.com/${updates.familyName.toLowerCase().replace(/\s+/g, "")}`,
            },
          });
        }
      },

      updateCampaign: (updates) => {
        const current = get().campaign;
        if (!current) return;
        set({
          campaign: {
            ...current,
            ...updates,
            children: updates.children ?? current.children,
          },
        });
      },

      setCampaignStatus: (status) => {
        const current = get().campaign;
        if (!current) return;
        set({ campaign: { ...current, status } });
      },

      addDonation: (donation) => {
        const current = get().campaign;
        if (!current) return;
        const id = `don-${Date.now()}`;
        const date = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        const newDonation = {
          id,
          date,
          thankYouSent: false,
          donorEmail: donation.donorEmail || "",
          ...donation,
        };
        const children = current.children.map((c) =>
          c.id === donation.childId
            ? { ...c, balance: (c.balance || 0) + Number(donation.amount || 0) }
            : c
        );
        const tx = {
          id: `tx-${Date.now()}`,
          date,
          type: "Donation",
          name: donation.donor,
          childId: donation.childId,
          amount: Number(donation.amount || 0),
          note: donation.message || "",
        };
        set({
          campaign: {
            ...current,
            children,
            donations: [newDonation, ...(current.donations || [])],
            transactions: [tx, ...(current.transactions || [])],
            totalRaised: (current.totalRaised || 0) + Number(donation.amount || 0),
            totalDonors: (current.totalDonors || 0) + 1,
          },
        });
      },

      markThankYouSent: (donationId) => {
        const current = get().campaign;
        if (!current) return;
        set({
          campaign: {
            ...current,
            donations: current.donations.map((d) =>
              d.id === donationId ? { ...d, thankYouSent: true } : d
            ),
          },
        });
      },

      issueEGiftCard: (childId) => {
        const current = get().campaign;
        const organizer = get().organizer;
        if (!current || !organizer) return null;

        const child = current.children.find((c) => c.id === childId);
        if (!child) return null;

        const amount = Number(child.balance || 0);
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let random = "";
        for (let i = 0; i < 4; i++) {
          random += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        const code = `BKF-${random}`;
        const date = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        const children = current.children.map((c) =>
          c.id === childId ? { ...c, balance: 0 } : c
        );

        const tx = {
          id: `tx-egift-${Date.now()}`,
          date,
          type: "eGift Card used",
          name: "—",
          childId,
          amount: 0,
          note: `Card ${code} sent to parent`,
        };

        const card = {
          childId,
          childName: child.firstName,
          familyName: organizer.familyName,
          organizerName: organizer.name,
          code,
          amount,
          date,
        };

        set({
          campaign: {
            ...current,
            children,
            transactions: [tx, ...(current.transactions || [])],
          },
          lastEGiftCard: card,
        });

        return card;
      },

      clearFamilyFund: () =>
        set({ organizer: null, campaign: null, lastEGiftCard: null }),
    }),
    {
      name: "family-fund-storage",
    }
  )
);

export default useFamilyFundStore;
