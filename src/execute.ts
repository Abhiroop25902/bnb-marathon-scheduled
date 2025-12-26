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

async function updateSensitivities(user: z.infer<typeof UserSchema>, updatedSensitivities: z.infer<typeof UserSchema>['preference']['sensitivities']) {
    //get current sensitivities
    const currSensitivities = user.preference.sensitivities;

    const sensitivityIdxMap = currSensitivities.reduce((idxMap, sens, idx) => {
        idxMap.set(sens.ingredient, idx);
        return idxMap;
    }, new Map<string, number>());

    updatedSensitivities.forEach(sens => {
        //check if it's present already, if yes update existing, else add at end
        if (sensitivityIdxMap.has(sens.ingredient)) {
            const idx = sensitivityIdxMap.get(sens.ingredient) as number;
            currSensitivities[idx].isSensitive ||= sens.isSensitive;
        } else {
            currSensitivities.push(sens);
        }
    });

    //now have to save currSensitivities

    const snap = db.collection("users").doc(user.id);

    await snap.update({
        "preference.sensitivities": currSensitivities
    });
}


export async function execute() {
    const stream = db.collection('users').stream();

    for await (const doc of stream) {
        // @ts-ignore
        const user = {id: doc.id, ...doc.data()} as z.infer<typeof UserSchema>;

        const lastDayLogs = await fetchLastDayLogsForGivenUser(user);

        if (lastDayLogs.length > 0) {
            const updatedSensitivities = await generateUpdatedSensitivities({
                currSensitivities: user.preference.sensitivities,
                prevDayLogs: lastDayLogs
            })

            if (updatedSensitivities) await updateSensitivities(user, updatedSensitivities);
        }
    }
}