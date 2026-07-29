import { getActivityLog } from "@/utils/activityLog";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from "@/components/ui/item";


interface latestActivitiesProps{
    slug: string;
    taskId?: string;
}

export async function LatestActivitiesList({ slug, taskId }: latestActivitiesProps){
    const latestActivities = await getActivityLog(slug, taskId)

    if(!latestActivities.success){
        return <p>{latestActivities.message}</p>
    }

    if(latestActivities.activities.length === 0){
        return <p>no activities found</p>
    }

    return(
        <div>
            <h2 className="text-lg font-semibold mr-8 mb-4"> Latest activities </h2>
            {latestActivities.activities.map((activity) => {
                return(
                    <Item key={activity.id}>
                        <ItemContent>
                            <ItemHeader>
                                <ItemTitle>{`${activity.user.name} ${activity.action}`}</ItemTitle>
                            </ItemHeader>
                            <ItemDescription>
                                {`at ${activity.createdAt.toDateString()}`}
                            </ItemDescription>
                        </ItemContent>
                    </Item>
                )
            })}
        </div>
    )
}