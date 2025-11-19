import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();

// Export Firestore instance for use in functions
export const db = admin.firestore();

/**
 * Calculate the total cost for a candle design
 *
 * @param {string} designId - The ID of the design
 * @returns {object} Cost breakdown with materials, labor, overhead, and total
 */
export const calculateDesignCost = functions.https.onCall(
  async (data, context) => {
    // Verify authentication
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "User must be authenticated to calculate costs"
      );
    }

    const {designId} = data;

    if (!designId) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "designId is required"
      );
    }

    try {
      // Get design document
      const designDoc = await db.collection("designs").doc(designId).get();

      if (!designDoc.exists) {
        throw new functions.https.HttpsError(
          "not-found",
          "Design not found"
        );
      }

      const design = designDoc.data()!;

      // Get design materials subcollection
      const materialsSnapshot = await db
        .collection("designs")
        .doc(designId)
        .collection("materials")
        .get();

      // Calculate material costs
      let totalMaterialCost = 0;
      const materialBreakdown = [];

      for (const matDoc of materialsSnapshot.docs) {
        const designMaterial = matDoc.data();
        const materialDoc = await db
          .collection("materials")
          .doc(designMaterial.materialId)
          .get();

        if (materialDoc.exists) {
          const material = materialDoc.data()!;
          const cost = designMaterial.quantity * material.unitCost;
          totalMaterialCost += cost;

          materialBreakdown.push({
            materialId: designMaterial.materialId,
            name: material.name,
            quantity: designMaterial.quantity,
            unitCost: material.unitCost,
            totalCost: cost,
          });
        }
      }

      // Calculate labor cost
      const laborCost = design.laborHours * design.laborRate;

      // Get overhead and markup from settings
      const overheadSetting = await db
        .collection("settings")
        .doc("default_overhead_percentage")
        .get();
      const markupSetting = await db
        .collection("settings")
        .doc("default_markup_percentage")
        .get();

      const overheadPercentage = overheadSetting.exists ?
        overheadSetting.data()!.value : 15;
      const markupPercentage = markupSetting.exists ?
        markupSetting.data()!.value : 100;

      // Calculate overhead
      const overhead = (totalMaterialCost + laborCost) *
        (overheadPercentage / 100);

      // Calculate total cost
      const totalCost = totalMaterialCost + laborCost + overhead;

      // Calculate retail price
      const retailPrice = totalCost * (1 + markupPercentage / 100);

      // Calculate profit
      const profit = retailPrice - totalCost;
      const profitMargin = (profit / retailPrice) * 100;

      return {
        designId,
        designName: design.name,
        materialCost: totalMaterialCost,
        laborCost,
        overhead,
        totalCost,
        retailPrice,
        profit,
        profitMargin,
        materialBreakdown,
        calculatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
    } catch (error) {
      console.error("Error calculating design cost:", error);
      throw new functions.https.HttpsError(
        "internal",
        "Failed to calculate design cost"
      );
    }
  }
);

/**
 * Trigger function when material cost is updated
 * Records the change in cost history
 */
export const onMaterialCostChange = functions.firestore
  .document("materials/{materialId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // Check if unitCost changed
    if (before.unitCost !== after.unitCost) {
      const {materialId} = context.params;

      // Create cost history entry
      await db.collection("costHistory").add({
        materialId,
        oldCost: before.unitCost,
        newCost: after.unitCost,
        changedAt: admin.firestore.FieldValue.serverTimestamp(),
        changedBy: context.auth?.uid || "system",
        notes: "Material cost updated",
      });

      console.log(
        `Cost history recorded for material ${materialId}: ` +
        `${before.unitCost} -> ${after.unitCost}`
      );
    }

    return null;
  });

/**
 * Generate a cost report for all designs
 */
export const generateCostReport = functions.https.onCall(
  async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "User must be authenticated"
      );
    }

    try {
      const designsSnapshot = await db.collection("designs").get();
      const reports = [];

      for (const designDoc of designsSnapshot.docs) {
        const designId = designDoc.id;

        // Call calculateDesignCost for each design
        const costData = await calculateDesignCost.run(
          {designId},
          {auth: context.auth, rawRequest: context.rawRequest}
        );

        reports.push(costData);
      }

      return {
        generatedAt: admin.firestore.FieldValue.serverTimestamp(),
        totalDesigns: reports.length,
        reports,
      };
    } catch (error) {
      console.error("Error generating cost report:", error);
      throw new functions.https.HttpsError(
        "internal",
        "Failed to generate cost report"
      );
    }
  }
);
