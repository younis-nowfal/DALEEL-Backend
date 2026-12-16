# Build & publish ASP.NET Core API (net8.0)
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["API/ApiLayer.csproj", "API/"]
COPY ["BusinesssLayer/BusinessLayer.csproj", "BusinesssLayer/"]
COPY ["DataAccessLayer/DataAccessLayer.csproj", "DataAccessLayer/"]
RUN dotnet restore "API/ApiLayer.csproj"
COPY . .
WORKDIR "/src/API"
RUN dotnet publish "ApiLayer.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080
# ASP.NET Core listens on 8080 by default in container images
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "ApiLayer.dll"]
