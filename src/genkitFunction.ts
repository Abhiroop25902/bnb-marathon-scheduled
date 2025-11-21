import {LogSchema, UserSchema} from "./types";
import {genkit, z} from "genkit";
import {googleAI} from "@genkit-ai/google-genai";

type paramType = {
    currSensitivities: Array<string>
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

    const response = await ai.generate({
        system: "You are a doctor specializing in helping make lives of women suffering from PCOD better. You have access to current sensitivities of a women along with her last's days observation of different types of food. You task is to analyse the new meal log observations and update the sensitivities of the women. The result of updated sensitivities should be provided as an array of strings",
        prompt: "What are the updated sensitivities?",
        tools: [getCurrSensitivitiesTool, getPrevDayLogs]
    })

    console.log(response);


}