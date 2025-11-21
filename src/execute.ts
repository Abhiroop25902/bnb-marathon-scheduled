import {db} from './firebase'
import {LogSchema, UserSchema} from "./types";
import {z} from 'genkit';
import {generateUpdatedSensitivities} from "./genkitFunction";


async function fetchLastDayLogsForGivenUser(user: z.infer<typeof UserSchema>) {
    const durationEndDate = new Date();
    const durationStartDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const snap = await db.collection("logs")
        .where("userId", "==", user.id)
        .where("createdAt", ">=", durationStartDate)
        .where("createdAt", "<=", durationEndDate)
        .orderBy("createdAt", "desc").get();

    return snap.docs.map(doc => ({id: doc.id, ...doc.data()})) as Array<z.infer<typeof LogSchema>>;
}


export async function execute() {
    const stream = db.collection('users').stream();

    for await (const doc of stream) {
        // @ts-ignore
        const user = {id: doc.id, ...doc.data()} as z.infer<typeof UserSchema>;

        const lastDayLogs = await fetchLastDayLogsForGivenUser(user);

        if (lastDayLogs.length > 0) {
            await generateUpdatedSensitivities({
                currSensitivities: user.preference.sensitivities,
                prevDayLogs: lastDayLogs
            })
            return;
        }
    }
}