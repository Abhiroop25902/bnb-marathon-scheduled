import {LogSchema, UserSchema} from "./types";
import {genkit, z} from "genkit";
import {googleAI} from "@genkit-ai/google-genai";

type paramType = {
    currSensitivities: z.infer<typeof UserSchema.shape.preference.shape.sensitivities>
    prevDayLogs: Array<z.infer<typeof LogSchema>>
}

export async function generateUpdatedSensitivities({currSensitivities, prevDayLogs}: paramType) {
    const ai = genkit({
            plugins: [googleAI()],
            model: googleAI.model('gemini-2.5-flash')
        }
    )

    // tools defined to give the response type
    const getCurrSensitivitiesTool = ai.defineTool({
        name: "getCurrSensitivitiesTool",
        description: "Retrieve the current sensitivities for the user",
        outputSchema: UserSchema.shape.preference.shape.sensitivities.describe("The list of sensitivities of the user"),
    }, async () => currSensitivities)

    const getPrevDayLogs = ai.defineTool({
        name: "getPrevDayLogs",
        description: "Retrieve the previous logs for the user",
        outputSchema: z.array(LogSchema).describe('The array of logs where every element is an independent food log')
    }, async () => prevDayLogs)

    const {output} = await ai.generate({
        tools: [getCurrSensitivitiesTool, getPrevDayLogs],
        output: {schema: UserSchema.shape.preference.shape.sensitivities},
        system: `You are a doctor specializing in helping make lives of women suffering from PCOD better. 
                You have access to current sensitivities of a women along with her last's days observation of different types of food. 
                Your task is to analyse the new meal log observations and update the sensitivities of the women. 
                Make sure to only add the most probable raw ingredient of the dish to maintain the fine-grained sensitivity list.
                For iterative approach, only append one raw ingredient sensitivity.
                There can be cases where no bad observation is logged, despite the dish having a sensitive ingredient, this means that the previous predictions were wrong, and you have to update the sensitivity list accordingly
                You are not allowed to delete any instance from the array, you can add new objects and edit existing objects (in case of prev wrong prediction case)`,
        prompt: "What are the updated sensitivities?"
    })

    console.log(output);
}