import { httpsCallable } from 'firebase/functions';
import { functions } from './config';

/**
 * Calculate design cost using Cloud Function
 */
export const calculateDesignCost = async (designId: string) => {
  const calculateCostFn = httpsCallable(functions, 'calculateDesignCost');

  try {
    const result = await calculateCostFn({ designId });
    return result.data;
  } catch (error: any) {
    console.error('Calculate cost error:', error);
    throw new Error(error.message);
  }
};

/**
 * Generate cost report for all designs
 */
export const generateCostReport = async () => {
  const generateReportFn = httpsCallable(functions, 'generateCostReport');

  try {
    const result = await generateReportFn();
    return result.data;
  } catch (error: any) {
    console.error('Generate report error:', error);
    throw new Error(error.message);
  }
};

/**
 * Generate material usage report
 */
export const generateUsageReport = async (period: string = 'monthly') => {
  const generateUsageFn = httpsCallable(functions, 'generateUsageReport');

  try {
    const result = await generateUsageFn({ period });
    return result.data;
  } catch (error: any) {
    console.error('Generate usage report error:', error);
    throw new Error(error.message);
  }
};
