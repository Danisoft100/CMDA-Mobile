import { usePagedResults } from "~/utils/usePagedResults";
import QueryFeedback from "~/components/QueryFeedback";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { useSelector } from "react-redux";
import AppContainer from "~/components/AppContainer";
import Button from "~/components/form/Button";
import SearchBar from "~/components/form/SearchBar";
import SelectField from "~/components/form/SelectField";
import MemberCard from "~/components/member/MemberCard";
import {
  DOCTOR_REGIONS,
  GLOBAL_NETWORK_REGIONS,
  STUDENT_REGIONS,
} from "~/constants/regions";
import { useGetAllUsersQuery } from "~/store/api/membersApi";
import { typography } from "~/theme";

const MembersScreen = ({ navigation }: any) => {
  const { user } = useSelector((state: any) => state.auth);

  const [page, setPage] = useState(1);
  const [searchBy, setSearchBy] = useState("");
  const [role, setRole] = useState<string>("");
  const [region, setRegion] = useState<string>("");

  const {
    currentData: allUsers,
    isLoading: loadingUsers,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllUsersQuery(
    { feedbackHandled: true, limit: 12, page, searchBy, role, region },
    { refetchOnMountOrArgChange: true },
  );

  const { items: members, totalPages } = usePagedResults(
    allUsers,
    page,
    JSON.stringify([searchBy, role, region]),
  );

  const { control } = useForm({ mode: "all" });

  return (
    <AppContainer gap={16}>
      <View style={{ gap: 8 }}>
        <SearchBar
          placeholder="Search members..."
          onSearch={(v) => {
            setPage(1);
            setSearchBy(v);
          }}
        />
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            gap: 8,
            flexWrap: "wrap",
            marginTop: 4,
          }}
        >
          {["Student", "Doctor", "GlobalNetwork"].map((item) => (
            <Button
              key={item}
              dense
              label={item}
              variant={role === item ? "filled" : "outlined"}
              onPress={() => {
                setPage(1);
                setRegion("");
                setRole((prev) => (prev === item ? "" : item));
              }}
            />
          ))}
        </View>

        {role && (
          <SelectField
            label="region"
            showLabel={false}
            placeholder="Select Chapter/Region"
            control={control}
            options={
              role === "Student"
                ? STUDENT_REGIONS
                : role === "Doctor"
                  ? DOCTOR_REGIONS
                  : GLOBAL_NETWORK_REGIONS
            }
            errors={{}}
            onSelect={(v: string) => {
              setPage(1);
              setRegion(v);
            }}
          />
        )}
      </View>

      <QueryFeedback
        label="members"
        loading={isFetching && !members.length}
        error={isError ? error : undefined}
        empty={!isFetching && !isError && !members.length}
        onRetry={refetch}
      />
      <View style={{ gap: 16 }}>
        {members
          ?.filter((x: any) => x._id !== user?._id)
          .map((mem: any, index: number) => (
            <MemberCard
              key={`${mem._id}-${index}`}
              memId={mem.membershipId}
              id={mem._id}
              fullName={mem.fullName}
              avatar={mem.avatarUrl}
              statusText={mem.statusText}
              role={mem.role}
              region={mem.region}
              width="auto"
              navigation={navigation}
            />
          ))}
      </View>

      <View>
        <Button
          disabled={page >= totalPages || isError}
          label={page >= totalPages ? "The End" : "Load More"}
          loading={loadingUsers || isFetching}
          onPress={() => setPage((prev) => prev + 1)}
        />
      </View>
    </AppContainer>
  );
};

export default MembersScreen;
