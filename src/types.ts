import {z} from 'genkit';
import {Timestamp} from "firebase-admin/firestore";

export const UserSchema = z.object({
    id: z.string().describe("the id of the user"),
    cycle: z.object({
        cycleLength: z.number().describe('The cycle length of period'),
        lastPeriodStart: z.instanceof(Timestamp).describe('the date when last period started'),
    }).describe('period cycle information'),
    onboarding: z.object({
        completed: z.boolean().describe('true if user onboarding is completed, else false'),
        completedAt: z.instanceof(Timestamp).describe('the timestamp when the onboarding is completed'),
        version: z.string().describe('The version of the onboarding UI'),
    }).describe('User onboarding information'),
    preference: z.object({
        proteinTarget_g: z.number().describe('The protein target per day of the user'),
        sensitivities: z.array(z.object({
            ingredient: z.string().describe('Ingredient'),
            isSensitive: z.boolean().describe('true if sensitive to this ingredient, else false'),
        })).describe('The sensitivities of the user'),
        vegetarian: z.boolean().describe('true if the user is vegetarian'),
    }),
});

export const LogSchema = z.object({
    id: z.string().describe("the id of the food log"),
    createdAt: z.instanceof(Timestamp).describe('the timestamp when the foodLog is created'),
    detectedFoods: z.array(z.string()).optional().describe('All the detected food items from the img'),
    estimatedMacros: z.object({
        carbs_g: z.number().describe('The carbs in gram approximated from the img'),
        fat_g: z.number().describe('The fats in gram approximated from the img'),
        protein_g: z.number().describe('The protein in gram approximated from the img'),
    }).optional().describe('All the macros approximated from the img'),
    imgUrl: z.string().optional().describe('The img url of the food consumed'),
    mealType: z.enum(["breakfast", "lunch", "snacks", "dinner", "other"]).describe('Defines if the food is eaten as breakfast, lunch, snack, dinner, or other'),
    processed: z.boolean().optional().describe('true if the food is processed'),
    rawText: z.string().describe('The raw text given by the user for the food she has consumed'),
    symptoms: z.array(z.string()).optional().describe('Log of any possible symptoms experienced by the woman'),
    userId: z.string().describe('the user id of the associated user'),
});
